from django.apps import apps
from django.conf import settings
from django.db import transaction
from rest_framework import serializers

from .models import PRODUCT_MODEL, Order, OrderItem


def product_model():
    return apps.get_model(PRODUCT_MODEL)


class OrderItemInputSerializer(serializers.Serializer):
    product = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.SerializerMethodField()

    line_total = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = OrderItem
        fields = (
            "product",
            "product_name",
            "quantity",
            "unit_price",
            "line_total",
        )

    def get_product_name(self, obj):
        return str(obj.product)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "status",
            "total",
            "phone",
            "delivery_address",
            "payment_method",
            "items",
            "created_at",
        )

        read_only_fields = (
            "id",
            "status",
            "total",
            "items",
            "created_at",
        )


class OrderCreateSerializer(serializers.Serializer):
    items = OrderItemInputSerializer(many=True, allow_empty=False)

    phone = serializers.CharField(
        required=False,
        allow_blank=True
    )

    delivery_address = serializers.CharField(
        required=False,
        allow_blank=True
    )

    payment_method = serializers.ChoiceField(
        choices=["mpesa", "paystack"],
        required=False
    )

    def validate_items(self, items):
        ids = [item["product"] for item in items]

        Product = product_model()

        found = {
            product.pk: product
            for product in Product.objects.filter(
                pk__in=ids,
                is_available=True
            )
        }

        missing = set(ids) - set(found.keys())

        if missing:
            raise serializers.ValidationError(
                f"Unknown or unavailable product id(s): {sorted(missing)}"
            )

        for item in items:
            item["product_obj"] = found[item["product"]]

        return items

    @transaction.atomic
    def create(self, validated_data):
        # Product prices always come from the database.
        # Never trust prices submitted by the frontend.
        price_field = getattr(
            settings,
            "PRODUCT_PRICE_FIELD",
            "price"
        )

        order = Order.objects.create(
            user=self.context["request"].user,
            phone=validated_data.get("phone", ""),
            delivery_address=validated_data.get("delivery_address", ""),
            payment_method=validated_data.get("payment_method", ""),
        )

        total = 0

        for item in validated_data["items"]:
            product = item["product_obj"]
            quantity = item["quantity"]

            price = getattr(product, price_field)

            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                unit_price=price,
            )

            total += price * quantity

        # No additional tax or checkout fee.
        order.total = total
        order.save(update_fields=["total"])

        return order