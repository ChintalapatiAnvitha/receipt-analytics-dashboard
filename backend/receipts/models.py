from django.db import models
from django.core.validators import MinValueValidator, FileExtensionValidator
from decimal import Decimal
import uuid

class Vendor(models.Model):
    name = models.CharField(max_length=200, unique=True)
    category = models.CharField(max_length=100, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'vendors'
        indexes = [
            models.Index(fields=['name']),
            models.Index(fields=['category']),
        ]

    def __str__(self):
        return self.name


class Receipt(models.Model):
    FILE_TYPE_CHOICES = [
        ('jpg', 'JPEG Image'),
        ('png', 'PNG Image'),
        ('pdf', 'PDF Document'),
        ('txt', 'Text File'),
    ]

    CATEGORY_CHOICES = [
        ('groceries', 'Groceries'),
        ('electronics', 'Electronics'),
        ('gas', 'Gas'),
        ('coffee', 'Coffee'),
        ('food', 'Food'),
        ('health', 'Health'),
        ('hardware', 'Hardware'),
        ('office', 'Office Supplies'),
        ('online', 'Online'),
        ('retail', 'Retail'),
        ('other', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name='receipts')
    date = models.DateField()
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    file_name = models.CharField(max_length=255)
    file_type = models.CharField(max_length=10, choices=FILE_TYPE_CHOICES)
    uploaded_file = models.FileField(
        upload_to='receipts/',
        validators=[FileExtensionValidator(allowed_extensions=['jpg', 'jpeg', 'png', 'pdf', 'txt'])]
    )
    raw_text = models.TextField(blank=True, null=True)
    confidence_score = models.FloatField(default=0.0)
    processed_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_manually_corrected = models.BooleanField(default=False)

    class Meta:
        db_table = 'receipts'
        ordering = ['-date', '-processed_at']
        indexes = [
            models.Index(fields=['date']),
            models.Index(fields=['amount']),
            models.Index(fields=['category']),
            models.Index(fields=['vendor']),
        ]

    def __str__(self):
        return f"{self.vendor.name} – ${self.amount} on {self.date}"


class ReceiptItem(models.Model):
    receipt = models.ForeignKey(Receipt, on_delete=models.CASCADE, related_name='items')
    name = models.CharField(max_length=200)
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))]
    )
    quantity = models.PositiveIntegerField(default=1)
    line_total = models.DecimalField(max_digits=10, decimal_places=2, blank=True)

    class Meta:
        db_table = 'receipt_items'
        indexes = [
            models.Index(fields=['receipt']),
            models.Index(fields=['name']),
        ]

    def save(self, *args, **kwargs):
        # Automatically calculate line_total if not set
        if not self.line_total:
            self.line_total = self.price * Decimal(self.quantity)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} – ${self.line_total}"
