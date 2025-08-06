from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'receipts', views.ReceiptViewSet, basename='receipt')

urlpatterns = [
    path('', include(router.urls)),
    # Replace upload_receipt reference with the class-based view
    path('upload/', views.ReceiptUploadView.as_view(), name='receipt-upload'),
]
