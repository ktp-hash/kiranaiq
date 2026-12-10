-- KiranaIQ Area Trend Radar Seed Data (Bidar 585401, Bengaluru 560001, Mumbai 400001)

begin;

insert into auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
values (
  '10000000-0000-0000-0000-000000000001',
  'ramesh.shop@kiranaiq.in',
  '',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"shop_name":"Sri Lakshmi Small Store","pincode":"585401"}',
  now(),
  now(),
  'authenticated',
  'authenticated'
) on conflict (id) do nothing;

insert into public.profiles (id, shop_name, owner_name, mobile_or_email, pincode, preferred_language)
values (
  '10000000-0000-0000-0000-000000000001',
  'Sri Lakshmi Small Store',
  'Ramesh Kulkarni',
  'ramesh.shop@kiranaiq.in',
  '585401',
  'en'
) on conflict (id) do nothing;

-- Starter 5 items (no past invoices needed)
insert into public.shop_current_items (shop_id, name_en, name_hi, name_kn, category, selling_price_inr)
values
  ('10000000-0000-0000-0000-000000000001', 'Amul Milk 500ml', 'अमूल दूध 500ml', 'ಅಮುಲ್ ಹಾಲು 500ml', 'Milk & Dairy', 28.00),
  ('10000000-0000-0000-0000-000000000001', 'Parle-G Biscuits', 'पार्ले-जी बिस्कुट', 'ಪಾರ್ಲೆ-ಜಿ ಬಿಸ್ಕತ್ತು', 'Biscuits & Snacks', 10.00),
  ('10000000-0000-0000-0000-000000000001', 'Tata Tea 250g', 'टाटा चाय 250g', 'ಟಾಟಾ ಟೀ 250g', 'Daily Essentials', 145.00),
  ('10000000-0000-0000-0000-000000000001', 'Fresh Bread', 'ताज़ा ब्रेड', 'ತಾಜಾ ಬ್ರೆಡ್', 'Daily Essentials', 40.00),
  ('10000000-0000-0000-0000-000000000001', 'Farm Eggs (6-Pack)', 'अंडे (6 का पैक)', 'ಮೊಟ್ಟೆ (6 ಪ್ಯಾಕ್)', 'Daily Essentials', 48.00);

-- Sample 10 Area Trends across Bidar 585401, Bengaluru 560001, Mumbai 400001
insert into public.area_trends (
  sku, pincode, time_window, category,
  name_en, name_hi, name_kn,
  source_platform, app_signal_badge_en, app_signal_badge_hi, app_signal_badge_kn,
  search_growth_pct, demand_range_label,
  why_trending_en, why_trending_hi, why_trending_kn,
  data_sources, carton_units, unit_label, carton_cost_inr, selling_price_per_unit_inr,
  expected_revenue_inr, expected_profit_inr, margin_pct, is_stockout_alert
)
values
  (
    'TRD-AMUL-KOOL', '585401', 'today', 'Cold Drinks',
    'Amul Kool Cold Coffee (180ml)', 'अमूल कूल कोल्ड कॉफी (180ml)', 'ಅಮುಲ್ ಕೂಲ್ ಕೋಲ್ಡ್ ಕಾಫಿ (180ml)',
    'Blinkit', 'Trending on Blinkit', 'Blinkit पर ट्रेंडिंग', 'Blinkit ನಲ್ಲಿ ಟ್ರೆಂಡಿಂಗ್',
    34, '+28% to +34%',
    'Daytime heat above 35°C + high afternoon visibility on Blinkit & Zepto in nearby urban pockets.',
    'दोपहर का तापमान 35°C से ऊपर + आस-पास Blinkit और Zepto पर तेज़ी से बढ़ती खोज।',
    'ಮಧ್ಯಾಹ್ನದ ತಾಪಮಾನ 35°C ದಾಟಿದೆ + ಹತ್ತಿರದ Blinkit ಮತ್ತು Zepto ನಲ್ಲಿ ಹೆಚ್ಚುತ್ತಿರುವ ಹುಡುಕಾಟ.',
    array['Public 10-Min App Signal', 'IMD Local Weather Forecast'],
    24, 'bottles', 480.00, 25.00, 600.00, 120.00, 25.00, false
  ),
  (
    'TRD-DARK-FANTASY', '585401', 'today', 'Biscuits & Snacks',
    'Sunfeast Dark Fantasy Choco Fill', 'सनफीस्ट डार्क फैंटेसी चोको फिल', 'ಸನ್‌ಫೀಸ್ಟ್ ಡಾರ್ಕ್ ಫ್ಯಾಂಟಸಿ ಚೋಕೋ',
    'Zepto', 'Stockout by 5 PM on Zepto', 'Zepto पर शाम 5 बजे स्टॉक आउट', 'Zepto ದಲ್ಲಿ ಸಂಜೆ 5ಕ್ಕೆ ಸ್ಟಾಕ್ ಖಾಲಿ',
    29, '+22% to +29%',
    'Frequent late-afternoon stockouts observed on Zepto & Instamart during school/college rush hours.',
    'शाम 4–6 बजे कॉलेज और स्कूल समय के दौरान Zepto व Instamart पर बार-बार स्टॉक खत्म दिख रहा है।',
    'ಸಂಜೆ 4–6 ರ ಅವಧಿಯಲ್ಲಿ Zepto ಮತ್ತು Instamart ನಲ್ಲಿ ಪದೇ ಪದೇ ಸ್ಟಾಕ್ ಖಾಲಿಯಾಗುತ್ತಿದೆ.',
    array['Public 10-Min App Signal', 'Evening Snack Window'],
    20, 'packs', 420.00, 26.50, 530.00, 110.00, 26.20, true
  ),
  (
    'TRD-MAAZA-600', '585401', 'week', 'Cold Drinks',
    'Maaza Mango Drink (600ml)', 'माज़ा मैंगो ड्रिंक (600ml)', 'ಮಾಜಾ ಮಾವಿನ ಜ್ಯೂಸ್ (600ml)',
    'Swiggy Instamart', 'High Demand on Instamart', 'Instamart पर भारी मांग', 'Instamart ನಲ್ಲಿ ಹೆಚ್ಚಿನ ಬೇಡಿಕೆ',
    31, '+24% to +31%',
    'Warm afternoon weather + promotional banners on 10-minute delivery apps this week.',
    'गर्म दोपहर का मौसम + इस सप्ताह 10-मिनट डिलीवरी ऐप्स पर प्रमुख प्रमोशन।',
    'ಬಿಸಿ ಹವಾಮಾನ + ಈ ವಾರ 10-ನಿಮಿಷದ ಆ್ಯಪ್‌ಗಳಲ್ಲಿ ಹೆಚ್ಚಿನ ಪ್ರಚಾರ.',
    array['Public 10-Min App Signal', 'IMD Local Weather Forecast'],
    24, 'bottles', 768.00, 40.00, 960.00, 192.00, 25.00, false
  ),
  (
    'TRD-EPIGAMIA-CURD', '585401', 'today', 'Milk & Dairy',
    'Amul Flavored Elaichi Milk (200ml)', 'अमूल इलायची मिल्क (200ml)', 'ಅಮುಲ್ ಏಲಕ್ಕಿ ಮಿಲ್ಕ್ (200ml)',
    'Blinkit', 'Trending on Blinkit', 'Blinkit पर ट्रेंडिंग', 'Blinkit ನಲ್ಲಿ ಟ್ರೆಂಡಿಂಗ್',
    24, '+18% to +24%',
    'Morning & afternoon grab-and-go dairy beverage searches rising across neighbourhood clusters.',
    'सुबह और दोपहर में तुरंत पीने वाले फ्लेवर्ड दूध की खोज तेजी से बढ़ी है।',
    'ಬೆಳಿಗ್ಗೆ ಮತ್ತು ಮಧ್ಯಾಹ್ನ ಫ್ಲೇವರ್ಡ್ ಹಾಲಿನ ಹುಡುಕಾಟ ಹೆಚ್ಚಾಗಿದೆ.',
    array['Public 10-Min App Signal', 'Category Seasonal Prior'],
    24, 'packs', 456.00, 25.00, 600.00, 144.00, 31.60, false
  ),
  (
    'TRD-TATA-TEA', '585401', 'festival', 'Daily Essentials',
    'Tata Tea Gold 250g + Ginger Masala', 'टाटा टी गोल्ड 250g', 'ಟಾಟಾ ಟೀ ಗೋಲ್ಡ್ 250g',
    'Zepto', 'Rising Ahead of Rain', 'बारिश से पहले बढ़ती मांग', 'ಮಳೆಯ ಮುನ್ನ ಹೆಚ್ಚುತ್ತಿರುವ ಬೇಡಿಕೆ',
    21, '+15% to +21%',
    'Forecasted evening showers and regional festival visitors lifting tea and biscuit combo buying.',
    'शाम की बारिश के अनुमान और त्योहारी मेहमानों से चाय और बिस्कुट की मांग बढ़ रही है।',
    'ಸಂಜೆ ಮಳೆಯ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಹಬ್ಬದ ಅತಿಥಿಗಳಿಂದ ಚಹಾ ಪುಡಿ ಬೇಡಿಕೆ ಹೆಚ್ಚಳ.',
    array['IMD Local Weather Forecast', 'Regional Festival Calendar'],
    12, 'packs', 1260.00, 125.00, 1500.00, 240.00, 19.00, false
  );

commit;
