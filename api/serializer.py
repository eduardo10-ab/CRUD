from rest_framework import serializers
from .models import ShoppingList, Product

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'nombre', 'precio', 'cantidad', 'lista_de_compra']
        
class ShoppingListSerializer(serializers.ModelSerializer):
    products = ProductSerializer(many=True, read_only=True)
    
    class Meta:
        model = ShoppingList
        fields = ['id', 'nombre', 'created_at', 'products']