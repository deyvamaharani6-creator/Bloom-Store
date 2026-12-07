import 'package:flutter/material.dart';
import 'models/product.dart';
import 'service/api_service.dart';

const burgundy = Color(0xFF350D0C);
const roseGold = Color(0xFFD9B8A0);
const ivory = Color(0xFFFFFFFF);

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  int selectedCategory = 0;

  final categories = const [
    ('All Flowers', Icons.local_florist_outlined),
    ('Buket Bunga', Icons.filter_vintage_outlined),
    ('Bunga Satuan', Icons.spa_outlined),
    ('Artificial', Icons.eco_outlined),
    ('Hampers', Icons.card_giftcard_outlined),
    ('Dekorasi', Icons.celebration_outlined),
  ];

  final products = const [
    {
      'name': 'Scarlet Romance',
      'category': 'Buket Bunga',
      'price': 'Rp 285.000',
      'image': 'https://images.unsplash.com/photo-1520763185298-1b434c919102?w=900',
      'tag': 'Bestseller',
    },
    {
      'name': 'Blush of Love',
      'category': 'Buket Bunga',
      'price': 'Rp 320.000',
      'image': 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900',
      'tag': 'Popular',
    },
    {
      'name': 'White Serenity',
      'category': 'Bunga Satuan',
      'price': 'Rp 175.000',
      'image': 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=900',
      'tag': 'New',
    },
    {
      'name': 'Everlasting Bloom',
      'category': 'Artificial',
      'price': 'Rp 210.000',
      'image': 'https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=900',
      'tag': 'Limited',
    },
  ];

  void showHomeMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF170807),
      body: LayoutBuilder(
        builder: (context, constraints) {
          final desktop = constraints.maxWidth >= 900;
          final horizontal = desktop ? 76.0 : 22.0;

          return CustomScrollView(
            slivers: [
              SliverToBoxAdapter(
                child: Container(
                  decoration: const BoxDecoration(
                    color: Color(0xFF260B0B),
                    border: Border(
                      bottom: BorderSide(color: Color(0x55D9B8A0)),
                    ),
                  ),
                  padding: EdgeInsets.symmetric(
                    horizontal: horizontal,
                    vertical: 18,
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.spa_outlined, color: roseGold, size: 31),
                      const SizedBox(width: 9),
                      const Text(
                        'Bloomé',
                        style: TextStyle(
                          color: ivory,
                          fontSize: 27,
                          fontStyle: FontStyle.italic,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const Spacer(),
                      if (desktop) ...[
                        _navText('Home', selected: true),
                        _navText('Shop'),
                        _navText('Occasions'),
                        _navText('About'),
                        const SizedBox(width: 22),
                      ],
                      IconButton(
                        tooltip: 'Search',
                        onPressed: () => showHomeMessage('Pencarian produk akan dihubungkan nanti.'),
                        icon: const Icon(Icons.search, color: ivory),
                      ),
                      IconButton(
                        tooltip: 'Wishlist',
                        onPressed: () => showHomeMessage('Wishlist akan dihubungkan nanti.'),
                        icon: const Icon(Icons.favorite_border, color: ivory),
                      ),
                      IconButton(
                        tooltip: 'Shopping bag',
                        onPressed: () => showHomeMessage('Keranjang akan dihubungkan nanti.'),
                        icon: const Icon(Icons.shopping_bag_outlined, color: ivory),
                      ),
                    ],
                  ),
                ),
              ),

              SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.fromLTRB(horizontal, 34, horizontal, 26),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(28),
                    child: SizedBox(
                      height: desktop ? 440 : 520,
                      child: Stack(
                        fit: StackFit.expand,
                        children: [
                          Image.network(
                            'https://plus.unsplash.com/premium_photo-1745493677711-70c716673537?q=80&w=1800&auto=format&fit=crop',
                            fit: BoxFit.cover,
                            errorBuilder: (_, __, ___) => Container(
                              color: const Color(0xFF35100F),
                            ),
                          ),
                          Container(
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                begin: Alignment.centerLeft,
                                end: Alignment.centerRight,
                                colors: [
                                  const Color(0xFF210706).withValues(alpha: 0.94),
                                  const Color(0xFF210706).withValues(alpha: 0.62),
                                  Colors.transparent,
                                ],
                              ),
                            ),
                          ),
                          Padding(
                            padding: EdgeInsets.all(desktop ? 58 : 28),
                            child: Align(
                              alignment: Alignment.centerLeft,
                              child: ConstrainedBox(
                                constraints: const BoxConstraints(maxWidth: 560),
                                child: Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text(
                                      'THE ART OF GIVING FLOWERS',
                                      style: TextStyle(
                                        color: roseGold,
                                        letterSpacing: 3,
                                        fontSize: 11,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                    const SizedBox(height: 18),
                                    Text(
                                      'Every bloom tells\na beautiful story.',
                                      style: TextStyle(
                                        color: ivory,
                                        fontSize: desktop ? 50.0 : 39.0,
                                        height: 1.12,
                                        fontWeight: FontWeight.w500,
                                      ),
                                    ),
                                    const SizedBox(height: 18),
                                    const Text(
                                      'Temukan rangkaian bunga istimewa untuk setiap momen berharga.',
                                      style: TextStyle(
                                        color: Color(0xFFE8DAD0),
                                        fontSize: 15,
                                        height: 1.6,
                                      ),
                                    ),
                                    const SizedBox(height: 27),
                                    FilledButton(
                                      onPressed: () {
                                        showHomeMessage('Katalog produk akan dihubungkan ke database.');
                                      },
                                      style: FilledButton.styleFrom(
                                        backgroundColor: const Color(0xFF741C25),
                                        foregroundColor: ivory,
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 28,
                                          vertical: 17,
                                        ),
                                        shape: const StadiumBorder(),
                                      ),
                                      child: const Text('Explore Collection  →'),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),

              SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.fromLTRB(horizontal, 18, horizontal, 8),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'FIND YOUR BLOOM',
                        style: TextStyle(
                          color: roseGold,
                          fontSize: 11,
                          letterSpacing: 3,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Shop by Category',
                        style: TextStyle(
                          color: ivory,
                          fontSize: 30,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      const SizedBox(height: 20),
                      SizedBox(
                        height: 48,
                        child: ListView.separated(
                          scrollDirection: Axis.horizontal,
                          itemCount: categories.length,
                          separatorBuilder: (_, __) => const SizedBox(width: 10),
                          itemBuilder: (context, index) {
                            final selected = selectedCategory == index;
                            return ChoiceChip(
                              selected: selected,
                              onSelected: (_) => setState(() => selectedCategory = index),
                              avatar: Icon(
                                categories[index].$2,
                                size: 17,
                                color: selected ? ivory : roseGold,
                              ),
                              label: Text(categories[index].$1),
                              labelStyle: TextStyle(
                                color: selected ? ivory : const Color(0xFFE5D5CA),
                                fontSize: 13,
                              ),
                              selectedColor: const Color(0xFF711C25),
                              backgroundColor: const Color(0xFF2A1110),
                              side: BorderSide(
                                color: selected ? roseGold : const Color(0x665B3932),
                              ),
                              shape: const StadiumBorder(),
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.fromLTRB(horizontal, 36, horizontal, 18),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'CURATED FOR YOU',
                              style: TextStyle(
                                color: roseGold,
                                fontSize: 11,
                                letterSpacing: 3,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            SizedBox(height: 8),
                            Text(
                              'Featured Flowers',
                              style: TextStyle(color: ivory, fontSize: 30),
                            ),
                          ],
                        ),
                      ),
                      TextButton(
                        onPressed: () => showHomeMessage('Semua produk akan ditampilkan di halaman katalog.'),
                        child: const Text(
                          'View all  →',
                          style: TextStyle(color: roseGold),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              SliverPadding(
                padding: EdgeInsets.fromLTRB(horizontal, 0, horizontal, 42),
                sliver: SliverGrid(
                  delegate: SliverChildBuilderDelegate(
                    (context, index) {
                      final product = products[index];
                      return _ProductCard(
                        name: product['name']!,
                        category: product['category']!,
                        price: product['price']!,
                        image: product['image']!,
                        tag: product['tag']!,
                        onFavorite: () => showHomeMessage('Produk ditambahkan ke wishlist (demo).'),
                        onTap: () => showHomeMessage('Detail produk akan dihubungkan nanti.'),
                      );
                    },
                    childCount: products.length,
                  ),
                  gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: desktop ? 4 : (constraints.maxWidth > 600 ? 2 : 2),
                    crossAxisSpacing: 18,
                    mainAxisSpacing: 20,
                    childAspectRatio: desktop ? 0.68 : 0.60,
                  ),
                ),
              ),

              SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.fromLTRB(horizontal, 8, horizontal, 50),
                  child: Container(
                    padding: EdgeInsets.all(desktop ? 34 : 24),
                    decoration: BoxDecoration(
                      color: const Color(0xFF2A0D0D),
                      borderRadius: BorderRadius.circular(24),
                      border: Border.all(color: roseGold.withValues(alpha: 0.35)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.card_giftcard_outlined, color: roseGold, size: 38),
                        const SizedBox(width: 18),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Flowers for every special moment',
                                style: TextStyle(color: ivory, fontSize: 20),
                              ),
                              SizedBox(height: 7),
                              Text(
                                'Birthday • Anniversary • Graduation • Thank You',
                                style: TextStyle(color: Color(0xFFD8C3B5), fontSize: 12),
                              ),
                            ],
                          ),
                        ),
                        if (desktop)
                          OutlinedButton(
                            onPressed: () {},
                            style: OutlinedButton.styleFrom(
                              foregroundColor: ivory,
                              side: const BorderSide(color: roseGold),
                            ),
                            child: const Text('Discover occasions'),
                          ),
                      ],
                    ),
                  ),
                ),
              ),

              SliverToBoxAdapter(
                child: Container(
                  color: const Color(0xFF260B0B),
                  padding: EdgeInsets.symmetric(horizontal: horizontal, vertical: 30),
                  child: const Column(
                    children: [
                      Text(
                        'Bloomé',
                        style: TextStyle(
                          color: ivory,
                          fontSize: 28,
                          fontStyle: FontStyle.italic,
                        ),
                      ),
                      SizedBox(height: 8),
                      Text(
                        'Flowers for a kinder world ♡',
                        style: TextStyle(color: roseGold, fontSize: 13),
                      ),
                      SizedBox(height: 12),
                      Text(
                        '© Bloom Store',
                        style: TextStyle(color: Color(0xFFB99D8C), fontSize: 11),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _navText(String label, {bool selected = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12),
      child: TextButton(
        onPressed: () => showHomeMessage('$label akan dibuka setelah halaman disambungkan.'),
        child: Text(
          label,
          style: TextStyle(
            color: selected ? roseGold : ivory,
            fontSize: 14,
          ),
        ),
      ),
    );
  }
}

class _ProductCard extends StatelessWidget {
  const _ProductCard({
    required this.name,
    required this.category,
    required this.price,
    required this.image,
    required this.tag,
    required this.onFavorite,
    required this.onTap,
  });

  final String name;
  final String category;
  final String price;
  final String image;
  final String tag;
  final VoidCallback onFavorite;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: const Color(0xFF29100F),
      borderRadius: BorderRadius.circular(20),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Image.network(
                    image,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(
                      color: const Color(0xFF3A1715),
                      child: const Icon(Icons.local_florist, color: roseGold, size: 42),
                    ),
                  ),
                  Positioned(
                    top: 10,
                    left: 10,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: const Color(0xFF350D0C).withValues(alpha: 0.88),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        tag,
                        style: const TextStyle(color: ivory, fontSize: 10),
                      ),
                    ),
                  ),
                  Positioned(
                    top: 5,
                    right: 5,
                    child: IconButton(
                      onPressed: onFavorite,
                      icon: const Icon(Icons.favorite_border, color: ivory),
                      style: IconButton.styleFrom(
                        backgroundColor: const Color(0xFF350D0C).withValues(alpha: 0.72),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(13, 13, 13, 15),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(category, style: const TextStyle(color: roseGold, fontSize: 10)),
                  const SizedBox(height: 6),
                  Text(
                    name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(color: ivory, fontSize: 16),
                  ),
                  const SizedBox(height: 7),
                  Text(
                    price,
                    style: const TextStyle(
                      color: Color(0xFFE5B8A8),
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
