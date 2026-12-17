/*
 * TWINS توينز — Menu data (single source of truth)
 * ------------------------------------------------
 * Used by the website AND by the payment function (netlify/functions/create-payment.js),
 * so the server always re-prices orders from this file and never trusts the browser.
 *
 * Prices are in EGP and come from the printed Egypt menu.
 * - price: a single price
 * - sizes: [{ k: 's' | 'm' | 'l', p: price }]   (zalabia: small / medium / large; tea: small / large)
 * - price: null  -> shown as "Ask at branch" and cannot be added to the cart
 * - opts: which customizer options the item gets (see OPTIONS at the bottom)
 * - cup:  colour of the liquid in the animated cup preview (drinks only)
 */
(function (root) {
  var CATEGORIES = [
    { id: 'zalabia',   en: 'Zalabia',               ar: 'الزلابية' },
    { id: 'hot',       en: 'Hot Drinks',            ar: 'المشروبات الساخنة' },
    { id: 'cold',      en: 'Juices & Iced',         ar: 'العصائر والمثلجات' },
    { id: 'shakes',    en: 'Milkshakes',            ar: 'ميلك شيك' },
    { id: 'mojito',    en: 'Mojitos',               ar: 'موهيتو' },
    { id: 'breakfast', en: 'Breakfast',             ar: 'الفطور' },
    { id: 'baladi',    en: 'Sudanese Baladi',       ar: 'البلدي' },
    { id: 'agashi',    en: 'Agashi',                ar: 'أقاشي',            brand: 'samara' },
    { id: 'shawarma',  en: 'Shawarma',              ar: 'الشاورما',         brand: 'samara' },
    { id: 'burgers',   en: 'Burgers & Crispy',      ar: 'البرجر والكرسبي',  brand: 'samara' },
    { id: 'fries',     en: 'Fries',                 ar: 'الفرايز',          brand: 'samara' },
    { id: 'sour',      en: 'Grape Leaves & Fatteh', ar: 'ورق عنب وفتة',     brand: 'sour' }
  ];

  var BRANDS = {
    samara: { en: 'by Samara', ar: 'من سمارة' },
    sour:   { en: 'by Sour — grape leaves & more', ar: 'من SOUR' }
  };

  function z(id, en, ar, den, dar, img, s, m, l, tags) {
    return { id: id, cat: 'zalabia', en: en, ar: ar, den: den, dar: dar, img: img,
      sizes: [{ k: 's', p: s }, { k: 'm', p: m }, { k: 'l', p: l }], opts: ['zalabia'], tags: tags || [] };
  }

  var ITEMS = [
    /* ---------- Zalabia ---------- */
    z('zal-twins', "Twins' Choice", 'توينز اختياري',
      'Build your own box: mix any of our sauces and toppings.', 'اختار صوصاتك وإضافاتك المفضلة في علبة واحدة.',
      'zal-twins', 129, 145, 195, ['signature']),
    z('zal-nutella', 'Pure Nutella', 'نوتيلا صافي',
      'Hot golden zalabia drowned in Nutella.', 'زلابية ذهبية سخنة غرقانة نوتيلا.', 'zal-nutella', 119, 139, 189, ['popular']),
    z('zal-nutella-white', 'Nutella & White Chocolate', 'نوتيلا وشكلاتة بيضاء',
      'Half Nutella, half white chocolate.', 'نص نوتيلا ونص شكلاتة بيضاء.', 'zal-nutella-white', 119, 139, 189),
    z('zal-lotus', 'Lotus & White Chocolate', 'لوتس وشكلاتة بيضاء',
      'Lotus spread, crushed biscuit and a white chocolate drizzle.', 'لوتس وبسكويت مطحون مع شكلاتة بيضاء.', 'zal-lotus', 119, 139, 189, ['popular']),
    z('zal-toffee', 'Toffee & White Chocolate', 'توفي وشكلاتة بيضاء',
      'Buttery toffee sauce over white chocolate.', 'صوص توفي مع شكلاتة بيضاء.', 'zal-toffee', 119, 139, 189),
    z('zal-white', 'White Chocolate', 'شكلاتة بيضاء',
      'Classic zalabia coated in white chocolate.', 'زلابية مغطاة بالشكلاتة البيضاء.', 'zal-white', 115, 135, 185),
    z('zal-dark', 'Dark Chocolate', 'شكلاتة سوداء',
      'Rich dark chocolate over crisp zalabia.', 'شكلاتة سوداء غنية على زلابية مقرمشة.', 'zal-dark', 115, 135, 185),
    z('zal-mix', 'White & Dark Mix', 'مكس بيضاء وسوداء',
      'The best of both chocolates.', 'أحلى ما في الشكلاتتين.', 'zal-mix', 115, 135, 185),
    z('zal-pistachio', 'Pistachio & White Chocolate', 'فستق وشكلاتة بيضاء',
      'Pistachio cream with white chocolate.', 'كريمة فستق مع شكلاتة بيضاء.', 'zal-pistachio', 140, 180, 230, ['signature']),
    z('zal-kinder', 'Kinder & White Chocolate', 'كندر وشكلاتة بيضاء',
      'Kinder chocolate and white chocolate sauce.', 'كندر مع صوص شكلاتة بيضاء.', 'zal-kinder', 130, 170, 220),
    z('zal-ferrero', 'Ferrero Rocher & White Chocolate', 'فريرو روشيه وشكلاتة بيضاء',
      'Hazelnut Ferrero crunch over white chocolate.', 'قرمشة فريرو بالبندق مع شكلاتة بيضاء.', 'zal-ferrero', 140, 180, 230),
    z('zal-nutella-ferrero', 'Nutella Ferrero', 'نوتيلا فريرو',
      'Nutella topped with Ferrero hazelnut crunch.', 'نوتيلا مع قرمشة فريرو.', 'zal-nutella', 140, 180, 230),
    z('zal-nescafe', 'Nescafé & White Chocolate', 'نسكافيه وشكلاتة بيضاء',
      'Coffee sauce meets white chocolate.', 'صوص نسكافيه مع شكلاتة بيضاء.', 'zal-nescafe', 130, 170, 220),
    z('zal-cream', 'Nutella & Cream', 'نوتيلا وقشطة',
      'Nutella with fresh qishta cream.', 'نوتيلا مع قشطة طازة.', 'zal-cream', 130, 170, 220),
    z('zal-honey', 'Natural Honey', 'عسل طبيعي',
      'The original: natural honey and sesame.', 'الأصلية: عسل طبيعي وسمسم.', 'zal-honey', 110, 130, 175, ['signature']),
    z('zal-sugar', 'Powdered Sugar', 'سكر بدرة',
      'Light, crisp and dusted with powdered sugar.', 'خفيفة ومقرمشة مع سكر بدرة.', 'zal-honey', 110, 130, 175),

    /* ---------- Hot drinks ---------- */
    { id: 'shai-maqannan', cat: 'hot', en: 'Shai Maqannan', ar: 'شاي مقنن',
      den: 'Our signature: burnt (caramelised) milk, red tea and sugar, a Sudanese ritual.',
      dar: 'مكون من حليب محروق وشاي أحمر وسكر، من الثقافات السودانية الأصيلة.',
      img: 'shai-maqannan', sizes: [{ k: 's', p: 35 }, { k: 'l', p: 45 }], opts: ['sugar', 'spice'], cup: '#B97A45', hot: true, tags: ['signature'] },
    { id: 'shai-bedra', cat: 'hot', en: 'Shai Bedra (Milk Tea)', ar: 'شاي بدرة',
      den: 'Red tea with powdered milk, loved everywhere in Sudan.',
      dar: 'شاي أحمر مع الحليب المجفف، من أشهر المشروبات في السودان.',
      img: 'shai-bedra', sizes: [{ k: 's', p: 35 }, { k: 'l', p: 45 }], opts: ['sugar', 'spice'], cup: '#D9B38C', hot: true, tags: ['popular'] },
    { id: 'nescafe', cat: 'hot', en: 'Nescafé', ar: 'نسكافيه', den: 'Creamy instant coffee with milk.', dar: 'نسكافيه كريمي بالحليب.',
      img: 'nescafe-2', price: 60, opts: ['sugar'], cup: '#A47148', hot: true },
    { id: 'hot-chocolate', cat: 'hot', en: 'Hot Chocolate', ar: 'هوت شوكليت', den: 'Thick, velvety hot chocolate.', dar: 'هوت شوكليت كثيف وناعم.',
      img: 'hotchoc-1', price: 60, opts: ['sugar'], cup: '#5A2E1B', hot: true },
    { id: 'red-tea', cat: 'hot', en: 'Red Tea', ar: 'شاي أحمر', den: 'Sudanese red tea, served in a glass.', dar: 'شاي أحمر في كباية.',
      img: 'redtea-3', price: 24, opts: ['sugar', 'spice'], cup: '#8E2B12', hot: true },
    { id: 'green-tea', cat: 'hot', en: 'Green Tea', ar: 'شاي أخضر', den: 'Light green tea.', dar: 'شاي أخضر خفيف.',
      img: 'greentea-0', price: 30, opts: ['sugar'], cup: '#9DA34A', hot: true },
    { id: 'sudanese-coffee', cat: 'hot', en: 'Sudanese Coffee', ar: 'قهوة سودانية', den: 'Spiced coffee with ginger, the Sudanese way.', dar: 'قهوة بالجنزبيل على الطريقة السودانية.',
      img: 'jebena-2', price: 48, opts: ['turkish'], cup: '#3B1F12', hot: true, tags: ['signature'] },
    { id: 'jebena', cat: 'hot', en: 'Jebena Coffee (pot)', ar: 'قهوة جبنة', den: 'A full jebena pot to share, with cups.', dar: 'جبنة كاملة للمشاركة مع الفناجين.',
      img: 'jebena-2', price: 180, opts: ['turkish'], cup: '#3B1F12', hot: true },
    { id: 'turkish-coffee', cat: 'hot', en: 'Turkish Coffee', ar: 'قهوة تركي', den: 'Strong, finely ground and slow brewed.', dar: 'قهوة تركي مضبوطة.',
      img: 'turkish-1', price: 54, opts: ['turkish'], cup: '#2E170C', hot: true },
    { id: 'french-coffee', cat: 'hot', en: 'French Coffee', ar: 'قهوة فرنساوي', den: 'Smooth coffee with hot milk.', dar: 'قهوة بالحليب.',
      img: 'french-3', price: 78, opts: ['sugar'], cup: '#B98B62', hot: true },

    /* ---------- Juices, soft drinks & iced ---------- */
    { id: 'mango', cat: 'cold', en: 'Mango Juice', ar: 'عصير منقة', den: 'Fresh, thick mango.', dar: 'منقة طازة.', img: 'mango-1', price: 78, opts: ['ice', 'sugar'], cup: '#F4A623' },
    { id: 'strawberry', cat: 'cold', en: 'Strawberry Juice', ar: 'عصير فراولة', den: 'Fresh strawberry juice.', dar: 'فراولة طازة.', img: 'strawberry-3', price: 78, opts: ['ice', 'sugar'], cup: '#D8334A' },
    { id: 'lemon', cat: 'cold', en: 'Lemon', ar: 'ليمون', den: 'Fresh lemon, mint optional.', dar: 'ليمون فريش.', img: 'lemon-4', price: 59, opts: ['ice', 'sugar'], cup: '#E9E27A' },
    { id: 'karkade', cat: 'cold', en: 'Karkade (Iced Hibiscus)', ar: 'كركدي', den: 'Chilled Sudanese hibiscus.', dar: 'كركدي سوداني مثلج.', img: 'hibiscus-0', price: null, opts: [], cup: '#8B1630', tags: ['signature'] },
    { id: 'tabaldi', cat: 'cold', en: 'Tabaldi (Baobab) Juice', ar: 'عصير تبلدي', den: 'Creamy baobab juice, a Sudanese classic.', dar: 'عصير تبلدي سوداني كريمي.', img: 'vanilla-4', price: null, opts: [], cup: '#EBDDC3', tags: ['signature'] },
    { id: 'iced-coffee', cat: 'cold', en: 'Iced Coffee', ar: 'آيس كوفي', den: 'Chilled coffee over ice.', dar: 'قهوة مثلجة.', img: 'icedcoffee-3', price: 72, opts: ['ice', 'sugar'], cup: '#8C5A3C' },
    { id: 'iced-lotus', cat: 'cold', en: 'Iced Lotus', ar: 'آيس لوتس', den: 'Iced latte blended with Lotus.', dar: 'آيس لاتيه باللوتس.', img: 'icedcoffee-4', price: 107, opts: ['ice'], cup: '#C08A55' },
    { id: 'iced-chocolate', cat: 'cold', en: 'Iced Chocolate', ar: 'آيس شوكليت', den: 'Chocolate milk over ice.', dar: 'شوكولاتة مثلجة.', img: 'icedcoffee-2', price: null, opts: ['ice'], cup: '#5A2E1B' },
    { id: 'pepsi', cat: 'cold', en: 'Pepsi', ar: 'بيبسي', den: 'Chilled can.', dar: 'كانز ساقع.', img: 'soda-4', price: 30, opts: [], cup: '#2B1408' },
    { id: '7up', cat: 'cold', en: '7UP', ar: 'سفن اب', den: 'Chilled can.', dar: 'كانز ساقع.', img: 'soda-4', price: 30, opts: [], cup: '#DDEBC5' },
    { id: 'steam', cat: 'cold', en: 'Steam', ar: 'استيم', den: 'Chilled soft drink.', dar: 'مشروب غازي ساقع.', img: 'soda-4', price: 30, opts: [], cup: '#C9302C' },
    { id: 'bozianos', cat: 'cold', en: 'Bozianos', ar: 'بزيانوس', den: 'Chilled soft drink.', dar: 'مشروب غازي ساقع.', img: 'soda-4', price: 30, opts: [], cup: '#E38B2C' },

    /* ---------- Milkshakes ---------- */
    { id: 'ms-nutella', cat: 'shakes', en: 'Nutella Milkshake', ar: 'ميلك شيك نوتيلا', den: 'Nutella blended with ice cream.', dar: 'نوتيلا مع آيس كريم.', img: 'milkshake-0', price: 137, opts: ['ice'], cup: '#6B3A22', tags: ['popular'] },
    { id: 'ms-oreo', cat: 'shakes', en: 'Oreo Milkshake', ar: 'ميلك شيك أوريو', den: 'Cookies & cream.', dar: 'أوريو وكريمة.', img: 'milkshake-4', price: 123, opts: ['ice'], cup: '#3A3330' },
    { id: 'ms-white', cat: 'shakes', en: 'White Chocolate Milkshake', ar: 'ميلك شيك شكلاتة بيضاء', den: 'Silky white chocolate.', dar: 'شكلاتة بيضاء ناعمة.', img: 'vanilla-4', price: 123, opts: ['ice'], cup: '#F1E6D0' },
    { id: 'ms-vanilla', cat: 'shakes', en: 'Vanilla Milkshake', ar: 'ميلك شيك فانيليا', den: 'The classic.', dar: 'الكلاسيك.', img: 'vanilla-4', price: 123, opts: ['ice'], cup: '#F4E9CF' },
    { id: 'ms-dark', cat: 'shakes', en: 'Dark Chocolate Milkshake', ar: 'ميلك شيك دارك شوكليت', den: 'Deep, dark and rich.', dar: 'شوكليت غامقة وغنية.', img: 'milkshake-3', price: 123, opts: ['ice'], cup: '#3A1C10' },
    { id: 'ms-blueberry', cat: 'shakes', en: 'Blueberry Milkshake', ar: 'ميلك شيك بلو بيري', den: 'Blueberry and vanilla.', dar: 'بلو بيري وفانيليا.', img: 'strawberry-3', price: 123, opts: ['ice'], cup: '#6C4A8C' },
    { id: 'ms-lotus', cat: 'shakes', en: 'Lotus Milkshake', ar: 'ميلك شيك لوتس', den: 'Lotus spread and biscuit crumble.', dar: 'لوتس وبسكويت.', img: 'caramel-3', price: 183, opts: ['ice'], cup: '#C08A55', tags: ['popular'] },
    { id: 'ms-caramel', cat: 'shakes', en: 'Caramel Milkshake', ar: 'ميلك شيك كراميل', den: 'Salted caramel swirl.', dar: 'كراميل.', img: 'caramel-0', price: 123, opts: ['ice'], cup: '#B9773B' },
    { id: 'ms-galaxy', cat: 'shakes', en: 'Galaxy Chocolate Milkshake', ar: 'ميلك شيك شوكولاتة جلاكسي', den: 'Galaxy milk chocolate.', dar: 'شوكولاتة جلاكسي.', img: 'milkshake-3', price: 157, opts: ['ice'], cup: '#6B3A22' },
    { id: 'ms-kinder', cat: 'shakes', en: 'Kinder Milkshake', ar: 'ميلك شيك كيندر', den: 'Kinder chocolate blended smooth.', dar: 'كيندر.', img: 'milkshake-0', price: 185, opts: ['ice'], cup: '#8A5A3A' },

    /* ---------- Mojitos ---------- */
    { id: 'mj-redbull', cat: 'mojito', en: 'Red Bull Mojito', ar: 'موهيتو ريدبول', den: 'Mint, lime and Red Bull.', dar: 'نعناع وليمون وريدبول.', img: 'mojito-4', price: 188, opts: ['ice'], cup: '#E9C46A' },
    { id: 'mj-blueberry', cat: 'mojito', en: 'Blueberry Mojito', ar: 'موهيتو بلو بيري', den: 'Blueberry, mint and soda.', dar: 'بلو بيري ونعناع وصودا.', img: 'bluemojito-0', price: 100, opts: ['ice'], cup: '#3D6CC7' },
    { id: 'mj-lemon-kiwi', cat: 'mojito', en: 'Lemon Kiwi Mojito', ar: 'موهيتو ليمون كيوي', den: 'Lemon, kiwi and mint.', dar: 'ليمون وكيوي ونعناع.', img: 'mojito-0', price: 138, opts: ['ice'], cup: '#A7C957' },
    { id: 'mj-kiwi', cat: 'mojito', en: 'Kiwi Mojito', ar: 'موهيتو كيوي', den: 'Fresh kiwi and mint.', dar: 'كيوي ونعناع.', img: 'kiwi-4', price: 161, opts: ['ice'], cup: '#7FB539' },

    /* ---------- Breakfast ---------- */
    { id: 'taamiya', cat: 'breakfast', en: "Ta'amiya (9 pcs)", ar: 'طلب طعمية ٩ قطع', den: 'Crispy falafel, nine pieces.', dar: 'طعمية مقرمشة.', img: 'falafel-2', price: 35, opts: ['notes'] },
    { id: 'ful-sesame', cat: 'breakfast', en: 'Ful with Sesame Oil', ar: 'طلب فول بزيت السمسم', den: 'Slow-cooked fava beans with sesame oil, Sudanese style.', dar: 'فول بزيت السمسم على الطريقة السودانية.', img: 'ful-1', price: 45, opts: ['spicy'], tags: ['signature'] },
    { id: 'dakwa', cat: 'breakfast', en: 'Dakwa Salad', ar: 'سلطة دكوة', den: 'Fresh salad in peanut (dakwa) dressing.', dar: 'سلطة بالدكوة.', img: 'salad-3', price: 35, opts: ['spicy'] },
    { id: 'fried-eggs', cat: 'breakfast', en: 'Fried Eggs', ar: 'بيض مقلي', den: 'Two eggs, fried.', dar: 'بيض مقلي.', img: 'eggs-3', price: 30, opts: ['notes'] },
    { id: 'boiled-egg', cat: 'breakfast', en: 'Boiled Egg', ar: 'بيض مسلوق', den: 'Boiled egg.', dar: 'بيض مسلوق.', img: 'eggs-0', price: 10, opts: [] },
    { id: 'green-salad', cat: 'breakfast', en: 'Green Salad', ar: 'سلطة خضراء', den: 'Fresh garden salad.', dar: 'سلطة خضراء.', img: 'salad-3', price: 20, opts: [] },
    { id: 'sujuk', cat: 'breakfast', en: 'Sujuk', ar: 'سجق', den: 'Spiced sausage, pan fried.', dar: 'سجق متبل.', img: 'sujuk-0', price: 160, opts: ['spicy'] },

    /* ---------- Sudanese Baladi ---------- */
    { id: 'aseeda-mulah', cat: 'baladi', en: 'Aseeda with Mulah Roub / Nai\u2019miya', ar: 'عصيدة ملاح روب / نعيمية', den: 'Sorghum aseeda with a yoghurt-based mulah stew.', dar: 'عصيدة مع ملاح روب أو نعيمية.', img: 'stew-0', price: 95, opts: ['notes'], tags: ['signature'] },
    { id: 'aseeda-taqliya', cat: 'baladi', en: 'Aseeda Taqliya', ar: 'عصيدة تقلية', den: 'Aseeda with taqliya, the dried-okra and meat stew.', dar: 'عصيدة مع ملاح تقلية.', img: 'stew-2', price: 95, opts: ['notes'] },
    { id: 'gurasa-taqliya', cat: 'baladi', en: 'Gurasa Taqliya', ar: 'قراصة تقلية', den: 'Sudanese gurasa flatbread with taqliya.', dar: 'قراصة مع تقلية.', img: 'stew-2', price: 95, opts: ['notes'] },
    { id: 'roub-salad', cat: 'baladi', en: 'Roub (Yoghurt) Salad', ar: 'سلطة روب', den: 'Cool yoghurt salad.', dar: 'سلطة روب.', img: 'salad-3', price: 45, opts: [] },
    { id: 'sambuxa', cat: 'baladi', en: 'Sambuxa', ar: 'سمبوسة', den: 'Crisp Sudanese samosas.', dar: 'سمبوسة مقرمشة.', img: 'samosa-3', price: 85, opts: ['spicy'] },
    { id: 'qashtota', cat: 'baladi', en: 'Qashtota', ar: 'قشطوطة', den: 'Creamy Sudanese dessert.', dar: 'حلوى قشطوطة.', img: 'zal-cream', price: null, opts: [] },

    /* ---------- Agashi (by Samara) ---------- */
    { id: 'kamuna-classic', cat: 'agashi', en: 'Kamuna Tray, Classic', ar: 'صينية الكمونة كلاسيك', den: 'Agashi + 2 fries + lemon, onion, shatta and tahini. For sharing.', dar: 'أقاشي + ٢ بطاطس + ليمون وبصل وشطة وطحينة.', img: 'agashi', price: 540, opts: ['spicy'], tags: ['popular'] },
    { id: 'kamuna-arabi', cat: 'agashi', en: 'Kamuna Tray, Arabi', ar: 'صينية الكمونة عربي', den: '7 Syrian-bread sandwiches + 2 fries + lemon, onion, shatta and tahini.', dar: '٧ سندوتش سوري + ٢ بطاطس + ليمون وبصل وشطة وطحينة.', img: 'agashi', price: 480, opts: ['spicy'] },
    { id: 'agashi-burger', cat: 'agashi', en: 'Agashi Burger', ar: 'برجر أقاشي', den: 'One agashi skewer in a burger bun.', dar: 'سيخة واحدة.', img: 'agashi', price: 90, opts: ['spicy'] },
    { id: 'agashi-classic', cat: 'agashi', en: 'Agashi Classic', ar: 'أقاشي كلاسيك', den: 'One skewer of peanut-spiced grilled meat.', dar: 'سيخة واحدة.', img: 'agashi', price: 78, opts: ['spicy'], tags: ['signature'] },
    { id: 'agashi-double', cat: 'agashi', en: 'Double Sandwich', ar: 'سندوتش دبل', den: 'Two skewers.', dar: 'سيختين.', img: 'agashi', price: 108, opts: ['spicy'] },
    { id: 'agashi-4', cat: 'agashi', en: 'Agashi, 4 Skewers', ar: 'طلب أقاشي ٤ سيخ', den: 'Four skewers.', dar: '٤ سيخ.', img: 'agashi', price: 240, opts: ['spicy'] },
    { id: 'agashi-arabi', cat: 'agashi', en: 'Agashi Arabi Meal, Classic', ar: 'وجبة أقاشي عربي كلاسيك', den: 'In Syrian bread, with fries.', dar: 'بالعيش السوري مع بطاطس.', img: 'agashi', price: 120, opts: ['spicy'] },
    { id: 'agashi-arabi-double', cat: 'agashi', en: 'Agashi Arabi Meal, Double', ar: 'وجبة أقاشي عربي دبل', den: 'Double portion, with fries.', dar: 'دبل مع بطاطس.', img: 'agashi', price: 180, opts: ['spicy'] },

    /* ---------- Shawarma (by Samara) ---------- */
    { id: 'shaw-sandwich', cat: 'shawarma', en: 'Chicken Shawarma Sandwich', ar: 'سندوتش شاورما فراخ', den: 'Syrian bread, chicken shawarma, toum and pickles.', dar: 'عيش سوري، شاورما فراخ، ثومية، مخلل.', img: 'shawarma-2', price: 90, opts: ['spicy'] },
    { id: 'shaw-large', cat: 'shawarma', en: 'Large Chicken Shawarma', ar: 'شاورما فراخ كبير', den: 'A bigger wrap with toum and pickles.', dar: 'عيش سوري، شاورما فراخ، ثومية، مخلل.', img: 'shawarma-4', price: 120, opts: ['spicy'] },
    { id: 'shaw-arabi', cat: 'shawarma', en: 'Arabi Shawarma Meal, Classic', ar: 'وجبة شاورما عربي كلاسيك', den: 'Shawarma, toum, pickles and fries.', dar: 'شاورما فراخ، ثومية، مخلل، بطاطس.', img: 'shawmeal-3', price: 100, opts: ['spicy'], tags: ['popular'] },
    { id: 'shaw-arabi-double', cat: 'shawarma', en: 'Arabi Shawarma Meal, Double', ar: 'وجبة شاورما عربي دبل', den: 'Double shawarma, toum, pickles and fries.', dar: 'دبل شاورما مع بطاطس.', img: 'shawmeal-3', price: 180, opts: ['spicy'] },
    { id: 'shaw-kids', cat: 'shawarma', en: 'Kids Meal', ar: 'وجبة أطفال', den: 'French bread shawarma, fries and a kids juice.', dar: 'عيش فرنساوي، شاورما، بطاطس وعصير أطفال.', img: 'shawarma-2', price: 90, opts: [] },

    /* ---------- Burgers & Crispy (by Samara) ---------- */
    { id: 'burger-classic', cat: 'burgers', en: 'Classic Beef Burger', ar: 'بيف برجر كلاسيك', den: 'Beef patty, sauces, vegetables and a special bun.', dar: 'قطعة لحم مع صوصات وخضار وخبز خاص.', img: 'burger-4', price: 108, opts: ['notes'] },
    { id: 'burger-double', cat: 'burgers', en: 'Double Beef Burger', ar: 'بيف برجر دبل', den: 'Two beef patties, sauces and vegetables.', dar: 'قطعتين لحم مع صوصات وخضار.', img: 'burger-3', price: 144, opts: ['notes'] },
    { id: 'burger-meal', cat: 'burgers', en: 'Burger Meal', ar: 'وجبة برجر', den: 'Double burger, fries and a soft drink.', dar: 'قطعتين لحم، بطاطس ومشروب غازي.', img: 'burgermeal-4', price: 190, opts: ['notes'], tags: ['popular'] },
    { id: 'crispy', cat: 'burgers', en: 'Crispy Sandwich', ar: 'كرسبي', den: 'Crispy chicken with sauces and vegetables.', dar: 'سندوتش كرسبي مع الصوصات والخضار.', img: 'crispy-4', price: 80, opts: ['spicy'] },
    { id: 'crispy-kids', cat: 'burgers', en: 'Crispy Kids Meal', ar: 'كرسبي وجبة أطفال', den: 'Crispy sandwich, fries and a kids juice.', dar: 'كرسبي مع بطاطس وعصير أطفال.', img: 'crispy-4', price: 108, opts: [] },

    /* ---------- Fries (by Samara) ---------- */
    { id: 'fries-cheese', cat: 'fries', en: 'Cheese Fries', ar: 'فرايز تشيز', den: 'Fries with melted cheese.', dar: 'بطاطس بالجبنة.', img: 'cheesefries-0', price: 54, opts: [] },
    { id: 'fries-jalapeno', cat: 'fries', en: 'Cheese Jalapeño Fries', ar: 'فرايز تشيز هالبينو', den: 'Cheese and jalapeños.', dar: 'جبنة وهالبينو.', img: 'cheesefries-4', price: 60, opts: [] },
    { id: 'fries-classic', cat: 'fries', en: 'Classic Fries', ar: 'فرايز كلاسيك', den: 'Golden and crisp.', dar: 'بطاطس مقرمشة.', img: 'fries-4', price: 42, opts: [] },

    /* ---------- Grape leaves & fatteh (by Sour) ---------- */
    { id: 'warak-enab', cat: 'sour', en: 'Grape Leaves (10 pcs)', ar: 'ورق عنب ١٠ حبات', den: 'Hand-rolled vine leaves.', dar: 'ورق عنب ملفوف باليد.', img: 'grape-2', price: 150, opts: [] },
    { id: 'cabbage-rolls', cat: 'sour', en: 'Stuffed Cabbage (10 pcs)', ar: 'محشي ملفوف ١٠ حبات', den: 'Rolled cabbage, stuffed.', dar: 'محشي ملفوف.', img: 'cabbage-0', price: 150, opts: [] },
    { id: 'fatteh-original', cat: 'sour', en: 'Original Fatteh', ar: 'فتة أصلية', den: 'Crisp bread, yoghurt and grape leaves.', dar: 'فتة أصلية.', img: 'fatteh-4', sizes: [{ k: 'm', p: 100 }, { k: 'l', p: 200 }], opts: [] },
    { id: 'fatteh-volcano', cat: 'sour', en: 'Volcano Fatteh', ar: 'فتة فولكينو', den: 'Our fiery, loaded fatteh.', dar: 'فتة فولكينو.', img: 'fatteh-2', sizes: [{ k: 'm', p: 130 }, { k: 'l', p: 230 }], opts: [] },
    { id: 'fatteh-beet', cat: 'sour', en: 'Beetroot Fatteh', ar: 'فتة شمندر', den: 'Fatteh with beetroot yoghurt.', dar: 'فتة بالشمندر.', img: 'fatteh-3', sizes: [{ k: 'm', p: 110 }, { k: 'l', p: 210 }], opts: [] },
    { id: 'fatteh-spicy', cat: 'sour', en: 'Spicy Fatteh', ar: 'فتة سبايسي', den: 'With a chilli kick.', dar: 'فتة حارة.', img: 'fatteh-2', sizes: [{ k: 'm', p: 100 }, { k: 'l', p: 200 }], opts: [] }
  ];

  var SIZE_LABELS = {
    s: { en: 'Small', ar: 'صغير' },
    m: { en: 'Medium', ar: 'وسط' },
    l: { en: 'Large', ar: 'كبير' }
  };

  /* Customizer options. None of them change the price. */
  var OPTIONS = {
    zalabia: { en: 'Serve', ar: 'التقديم', choices: [
      { en: 'Sauce on top', ar: 'الصوص فوق' }, { en: 'Sauce on the side', ar: 'الصوص جانبي' }] },
    sugar: { en: 'Sugar', ar: 'السكر', choices: [
      { en: 'No sugar', ar: 'بدون' }, { en: 'Light', ar: 'خفيف' }, { en: 'Normal', ar: 'عادي' }, { en: 'Extra', ar: 'زيادة' }], def: 2 },
    spice: { en: 'Spice', ar: 'البهارات', choices: [
      { en: 'Classic', ar: 'عادي' }, { en: 'Extra ginger', ar: 'جنزبيل زيادة' }, { en: 'Cardamom', ar: 'هيل' }] },
    turkish: { en: 'Sugar', ar: 'السكر', choices: [
      { en: 'Sada (none)', ar: 'سادة' }, { en: 'Arriha (light)', ar: 'ع الريحة' }, { en: 'Mazboot (medium)', ar: 'مضبوط' }, { en: 'Ziyada (sweet)', ar: 'زيادة' }], def: 2 },
    ice: { en: 'Ice', ar: 'الثلج', choices: [
      { en: 'Normal ice', ar: 'ثلج عادي' }, { en: 'Light ice', ar: 'ثلج خفيف' }, { en: 'No ice', ar: 'بدون ثلج' }] },
    spicy: { en: 'Shatta (chilli)', ar: 'الشطة', choices: [
      { en: 'No shatta', ar: 'بدون شطة' }, { en: 'Mild', ar: 'خفيفة' }, { en: 'Hot', ar: 'حارة' }] },
    notes: null
  };

  var MENU = { CATEGORIES: CATEGORIES, BRANDS: BRANDS, ITEMS: ITEMS, SIZE_LABELS: SIZE_LABELS, OPTIONS: OPTIONS, CURRENCY: 'EGP' };

  if (typeof module !== 'undefined' && module.exports) module.exports = MENU;
  else root.TWINS_MENU = MENU;
})(this);
