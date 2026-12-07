/* Catalogue for the static demo. Mirrors the seeded Django catalogue. */
const STORE = { name: 'إياد ستور' };

const CATEGORIES = [
  { slug: 'electronics', name: 'إلكترونيات' },
  { slug: 'clothes', name: 'ملابس' },
  { slug: 'home', name: 'المنزل والمطبخ' },
  { slug: 'sport', name: 'رياضة' }
];

const PRODUCTS = [
  {
    id: 1, name: 'سماعة بلوتوث لاسلكية', category: 'electronics', price: 349, stock: 14,
    image: 'images/earbuds.jpg',
    description: 'سماعة لاسلكية بعلبة شحن، تعمل حتى 24 ساعة متواصلة وصوت نقي للمكالمات.'
  },
  {
    id: 2, name: 'شاحن سريع 25 واط', category: 'electronics', price: 189, stock: 30,
    image: 'images/charger.jpg',
    description: 'شاحن USB-C سريع مع كابل 1 متر، متوافق مع معظم الهواتف الحديثة.'
  },
  {
    id: 3, name: 'باور بانك 10000 مللي أمبير', category: 'electronics', price: 425, stock: 9,
    image: 'images/powerbank.jpg',
    description: 'بطارية متنقلة بمنفذين، تشحن الهاتف مرتين كاملتين.'
  },
  {
    id: 4, name: 'تيشيرت قطن أوفر سايز', category: 'clothes', price: 249, stock: 25,
    image: 'images/tshirt.jpg',
    description: 'قطن 100%، مقاسات من M إلى XXL، متوفر بثلاثة ألوان.'
  },
  {
    id: 5, name: 'بنطلون جينز كلاسيك', category: 'clothes', price: 549, stock: 12,
    image: 'images/jeans.jpg',
    description: 'جينز مستقيم بخصر مريح، خامة ثقيلة تدوم مع الاستخدام اليومي.'
  },
  {
    id: 6, name: 'جاكيت خفيف للموسم', category: 'clothes', price: 699, stock: 0,
    image: 'images/jacket.jpg',
    description: 'جاكيت خفيف مقاوم للرياح، مناسب للصبح والمساء.'
  },
  {
    id: 7, name: 'طقم أكواب زجاج 6 قطع', category: 'home', price: 159, stock: 20,
    image: 'images/glasses.jpg',
    description: 'أكواب زجاج مقاوم للحرارة، مناسبة للشاي والقهوة والعصائر.'
  },
  {
    id: 8, name: 'مقلاة غير لاصقة 26 سم', category: 'home', price: 389, stock: 8,
    image: 'images/pan.jpg',
    description: 'قاعدة سميكة وتوزيع حرارة متساوٍ، تصلح لكل أنواع البوتاجاز.'
  },
  {
    id: 9, name: 'سجادة يوجا مانعة للانزلاق', category: 'sport', price: 299, stock: 15,
    image: 'images/yogamat.jpg',
    description: 'سماكة 6 مم، سطح مانع للانزلاق وحزام حمل.'
  },
  {
    id: 10, name: 'دمبل قابل للتعديل 10 كجم', category: 'sport', price: 459, stock: 6,
    image: 'images/dumbbell.jpg',
    description: 'أوزان قابلة للتعديل من 2 إلى 10 كجم للتمرين في المنزل.'
  }
];
