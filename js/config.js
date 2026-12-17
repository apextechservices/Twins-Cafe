/*
 * TWINS توينز — Site configuration
 * Edit branches, hours, contacts, payments, offers and the seasonal banner here.
 * Everything marked TODO must be confirmed with the client before launch.
 */
window.TWINS_CONFIG = {
  brand: { en: 'Twins', ar: 'توينز' },

  contact: {
    phone: '+249912331964',            // main line (Sudan)
    phoneDisplay: '+249 91 233 1964',
    email: 'aboisam1991@gmail.com',
    egyptWhatsapp: '201207061111',      // TODO: confirm the Egypt line for catering & general orders (currently Nasr City)
    facebook: 'https://www.facebook.com/twinscafesudan',
    instagram: 'https://www.instagram.com/twins.cafe.sd',
    facebookFollowers: '827K'
  },

  /*
   * Hours use 24h "HH:MM". If close < open, the branch closes after midnight.
   * TODO: every branch's opening hours are placeholders (09:00–02:00). Confirm them.
   * status: 'open' | 'temporarily-closed'
   * online: true = online ordering + online payment (Egypt, EGP)
   */
  branches: [
    { id: 'nasr-city', country: 'EG', tz: 'Africa/Cairo', online: true, status: 'open',
      en: 'Nasr City', ar: 'مدينة نصر', cityEn: 'Cairo', cityAr: 'القاهرة',
      addrEn: '37 El-Sheikh Ahmed El-Sawy St, off Makram Ebeid, Nasr City',
      addrAr: '٣٧ شارع الشيخ أحمد الصاوي، متفرع من مكرم عبيد، مدينة نصر',
      phone: '01207061111', whatsapp: '201207061111',
      maps: '37 El-Sheikh Ahmed El-Sawy, Makram Ebeid, Nasr City, Cairo',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'craft-zone', country: 'EG', tz: 'Africa/Cairo', online: true, status: 'open',
      en: 'Craft Zone', ar: 'كرافت زون', cityEn: 'Cairo', cityAr: 'القاهرة',
      addrEn: 'Craft Zone, Block 9', addrAr: 'كرافت زون، بلوك ٩',
      phone: '01276864173', whatsapp: '201276864173',   // TODO: confirm phone & city for this branch
      maps: 'Twins Craft Zone Block 9',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'agouza', country: 'EG', tz: 'Africa/Cairo', online: true, status: 'open',
      en: 'Agouza', ar: 'العجوزة', cityEn: 'Giza', cityAr: 'الجيزة',
      addrEn: '16 El-Adib St, off Naguib Mahfouz, Agouza',
      addrAr: '١٦ شارع الأديب، متفرع من نجيب محفوظ، العجوزة',
      phone: '01070754935', whatsapp: '201070754935',
      maps: 'Twins Alagouza توينز العجوزة',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'alexandria', country: 'EG', tz: 'Africa/Cairo', online: true, status: 'open',
      en: 'Sidi Beshr', ar: 'سيدي بشر', cityEn: 'Alexandria', cityAr: 'الإسكندرية',
      addrEn: '133 Khaled Ibn Al Walid, Sidi Beshr Bahri (Montaza 1)',
      addrAr: '١٣٣ خالد ابن الوليد، سيدي بشر بحري (المنتزه ١)',
      phone: '01276864173', whatsapp: '201276864173',
      maps: '133 Khaled Ibn Al Walid, Sidi Beshr, Alexandria',
      hours: { open: '09:00', close: '02:00' } },

    { id: 'omdurman', country: 'SD', tz: 'Africa/Khartoum', online: false, status: 'open',
      en: 'Omdurman', ar: 'أم درمان', cityEn: 'Omdurman', cityAr: 'أم درمان',
      addrEn: 'Nile Street', addrAr: 'شارع النيل',
      phone: '+249912331964', whatsapp: '249912331964',
      maps: 'توينز كافي - فرع امدرمان',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'khartoum-nile', country: 'SD', tz: 'Africa/Khartoum', online: false, status: 'open',
      en: 'Khartoum, Nile St', ar: 'الخرطوم، شارع النيل', cityEn: 'Khartoum', cityAr: 'الخرطوم',
      addrEn: 'Nile Street', addrAr: 'شارع النيل',
      phone: '+249912331964', whatsapp: '249912331964',
      maps: 'Twins cafe Nile Street Khartoum',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'dongola', country: 'SD', tz: 'Africa/Khartoum', online: false, status: 'open',
      en: 'Dongola', ar: 'دنقلا', cityEn: 'Dongola', cityAr: 'دنقلا',
      addrEn: 'Al-Daraja Al-Oula, Fadl Street', addrAr: 'الدرجة الأولى، شارع فضل',
      phone: '+249111182222', whatsapp: '249111182222',
      maps: 'Twins Dongola Fadl Street',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'gedaref', country: 'SD', tz: 'Africa/Khartoum', online: false, status: 'open',
      en: 'Gedaref', ar: 'القضارف', cityEn: 'Gedaref', cityAr: 'القضارف',
      addrEn: 'Gedaref', addrAr: 'القضارف',
      phone: '+249912331964', whatsapp: '249912331964',
      maps: '2CV3+JGM Gedaref',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'port-sudan-1', country: 'SD', tz: 'Africa/Khartoum', online: false, status: 'open',
      en: 'Port Sudan', ar: 'بورتسودان', cityEn: 'Port Sudan', cityAr: 'بورتسودان',
      addrEn: 'Port Sudan (J6J9+86G)', addrAr: 'بورتسودان',
      phone: '+249912331964', whatsapp: '249912331964',   // TODO: confirm this location belongs to Twins
      maps: 'J6J9+86G Port Sudan',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'port-sudan-2', country: 'SD', tz: 'Africa/Khartoum', online: false, status: 'open',
      en: 'Port Sudan II', ar: 'بورتسودان ٢', cityEn: 'Port Sudan', cityAr: 'بورتسودان',
      addrEn: 'Port Sudan (J66F+8PR)', addrAr: 'بورتسودان',
      phone: '+249912331964', whatsapp: '249912331964',   // TODO: confirm this location belongs to Twins
      maps: 'J66F+8PR Port Sudan',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'khartoum-azhari', country: 'SD', tz: 'Africa/Khartoum', online: false, status: 'temporarily-closed',
      en: 'Khartoum, Al-Azhari', ar: 'الخرطوم، الأزهري', cityEn: 'Khartoum', cityAr: 'الخرطوم',
      addrEn: 'Al-Azhari (GH8R+XX4)', addrAr: 'الأزهري',
      phone: '+249912331964', whatsapp: '249912331964',
      maps: 'GH8R+XX4 Khartoum',
      hours: { open: '09:00', close: '02:00' } },
    { id: 'khartoum-central', country: 'SD', tz: 'Africa/Khartoum', online: false, status: 'temporarily-closed',
      en: 'Khartoum', ar: 'الخرطوم', cityEn: 'Khartoum', cityAr: 'الخرطوم',
      addrEn: 'Khartoum (GGQ5+7GC)', addrAr: 'الخرطوم',
      phone: '+249912331964', whatsapp: '249912331964',
      maps: 'GGQ5+7GC Khartoum',
      hours: { open: '09:00', close: '02:00' } }
  ],

  /*
   * Payments
   * - card & wallet go through Paymob (needs the serverless function + keys, see README)
   * - instapay shows the handle below and the customer sends a screenshot on WhatsApp
   * - cash: pay at pickup / on delivery
   */
  payments: {
    endpoint: '/api/create-payment',
    instapayHandle: 'twins@instapay',       // TODO: real InstaPay address
    instapayName: 'Twins Cafe',             // TODO
    deliveryFee: 0,                         // TODO: set a delivery fee (EGP) or 0 if quoted by the branch
    minOrder: 0
  },

  /* Optional: paste a Formspree form URL to ALSO email reservations/catering requests. */
  formspree: '',

  /* Seasonal banner — switch on/off and change the copy here. */
  seasonal: {
    enabled: true,
    id: 'winter-2026',
    en: 'Winter nights call for Shai Maqannan. Order online for pickup or delivery.',
    ar: 'ليالي الشتا عايزة شاي مقنن، اطلب أونلاين استلام أو توصيل.',
    ctaEn: 'Order now', ctaAr: 'اطلب الآن', href: '#menu'
    // Ramadan example:
    // en: 'Ramadan Kareem: iftar & suhoor platters at every branch.',
    // ar: 'رمضان كريم: صواني إفطار وسحور في كل الفروع.'
  },

  /* Offers from the brand. Details/prices change, so customers ask the branch. */
  offers: [
    { id: 'midweek', en: 'Mid-Week Offer', ar: 'عرض منتصف الأسبوع',
      den: 'A midweek treat, every week. Ask your branch for this week’s deal.',
      dar: 'دلع نص الأسبوع كل أسبوع. اسأل الفرع عن عرض الأسبوع.', img: 'gallery/tea-zalabia.jpg' },
    { id: 'bogo', en: 'Zalabia Buy One, Get One', ar: 'زلابية: اشتري واحدة والتانية هدية',
      den: 'Double the zalabia on selected days. Check with your branch.',
      dar: 'زلابية دبل في أيام مختارة. اسأل الفرع.', img: 'gallery/zalabia-pistachio.jpg' },
    { id: 'lametna', en: 'Lametna Gathering Platter', ar: 'صينية لمتنا',
      den: 'A sharing platter built for the whole family and friends.',
      dar: 'صينية كبيرة للمة الأهل والأصحاب.', img: 'gallery/zalabia-spread.jpg' }
  ]
};
