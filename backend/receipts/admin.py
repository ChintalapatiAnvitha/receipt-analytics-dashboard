from django.contrib import admin
from django.contrib import admin
from .models import Receipt, Vendor

@admin.register(Receipt)
class ReceiptAdmin(admin.ModelAdmin):
    list_display = ('vendor', 'date', 'amount', 'category')

@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ('name', 'category')
