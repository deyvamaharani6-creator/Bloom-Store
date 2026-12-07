class Product {
  final int id;
  final String name;
  final String? description;
  final double price;
  final int stock;
  final int categoryId;
  final String? imageUrl;
  final String? categoryName;

  const Product({
    required this.id,
    required this.name,
    this.description,
    required this.price,
    required this.stock,
    required this.categoryId,
    this.imageUrl,
    this.categoryName,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: (json['id'] as num).toInt(),
      name: (json['name'] ?? '').toString(),
      description: json['description']?.toString(),
      price: (json['price'] as num?)?.toDouble() ?? 0,
      stock: (json['stock'] as num?)?.toInt() ?? 0,
      categoryId: (json['categoryId'] as num?)?.toInt() ?? 0,
      imageUrl: json['imageUrl']?.toString(),
      categoryName: json['categoryName']?.toString(),
    );
  }
}
