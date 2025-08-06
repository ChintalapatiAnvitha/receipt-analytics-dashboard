from rest_framework import serializers
from .models import Vendor, Receipt, ReceiptItem

class VendorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = '__all__'

class ReceiptItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReceiptItem
        fields = ['id', 'name', 'price', 'quantity', 'line_total']

class ReceiptSerializer(serializers.ModelSerializer):
    vendor_name = serializers.CharField(source='vendor.name', read_only=True)
    items = ReceiptItemSerializer(many=True, read_only=True)

    class Meta:
        model = Receipt
        fields = [
            'id', 'vendor', 'vendor_name', 'date', 'amount', 'category',
            'file_name', 'file_type', 'uploaded_file', 'confidence_score',
            'processed_at', 'updated_at', 'is_manually_corrected', 'items'
        ]

class ReceiptUploadSerializer(serializers.Serializer):
    file = serializers.FileField()

    def validate_file(self, value):
        max_size = 10 * 1024 * 1024  # 10MB
        if value.size > max_size:
            raise serializers.ValidationError("File size cannot exceed 10MB.")
        ext = value.name.split('.')[-1].lower()
        if ext not in ['jpg', 'jpeg', 'png', 'pdf', 'txt']:
            raise serializers.ValidationError(f"Unsupported file extension: .{ext}")
        return value
