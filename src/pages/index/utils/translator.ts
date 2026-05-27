    // القاموس المركزي الشامل
    // يمكنك إضافة أي اسم أداة أو كلمة هنا وسيقوم النظام بترجمتها تلقائياً في كل مكان
    export const DICTIONARY: Record<string, Record<string, string>> = {
        "Revo": { "en": "Revo", "ar": "ريفو" },
        "A comprehensive and advanced suite of tools for all your needs": { "en": "A comprehensive and advanced suite of tools for all your needs", "ar": "مجموعة أدوات شاملة ومتطورة لتلبية جميع احتياجاتك" },
        "Search for a tool...": { "en": "Search for a tool...", "ar": "ابحث عن أداة..." },
        "Day-tools": { "en": "Day-tools", "ar": "أدوات يومية" },
        "Security": { "en": "Security", "ar": "الأمن السيبراني" },
        "MediaTools": { "en": "Media", "ar": "ميديا" },
        "Converters": { "en": "Converters", "ar": "محولات" },
        "Network": { "en": "Network", "ar": "شبكات" },
        "Games": { "en": "Games", "ar": "ألعاب" },
        "Settings": { "en": "Settings", "ar": "الإعدادات" },
        "Theme": { "en": "Theme", "ar": "المظهر" },
        "Light": { "en": "Light", "ar": "فاتح" },
        "Dark": { "en": "Dark", "ar": "داكن" },
        "System": { "en": "System", "ar": "النظام" },
        "Language": { "en": "Language", "ar": "اللغة" },
        "English": { "en": "English", "ar": "English" },
        "Arabic": { "en": "Arabic", "ar": "العربية" },

        "RevoTasks": { "en": "RevoTasks", "ar": "مهام ريفو" },
        "CyberCalculator": { "en": "CyberCalculator", "ar": "الحاسبة السايبرانية" },
        "RevoNotepad": { "en": "RevoNotepad", "ar": "مفكرة ريفو" },
        "TasbihCounter": { "en": "TasbihCounter", "ar": "المسبحة الإلكترونية" },
        "RevoWeather": { "en": "RevoWeather", "ar": "طقس ريفو" },
        "AgeCalculator": { "en": "AgeCalculator", "ar": "حاسبة العمر" },
        "QRCodeGenerator": { "en": "QRCodeGenerator", "ar": "مولد رمز الاستجابة السريعة" },
        "Stopwatch": { "en": "Stopwatch", "ar": "ساعة الإيقاف" },
        "RevoTimer": { "en": "RevoTimer", "ar": "مؤقت ريفو" },
        "PixelToDotMapper": { "en": "Pixel-to-Dot Mapper", "ar": "بكسل إلى نقاط" },
        "TextCounter": { "en": "TextCounter", "ar": "عداد النصوص" },

        "PasswordGenerator": { "en": "PasswordGenerator", "ar": "مولد كلمات المرور" },
        "RevoEncryption": { "en": "RevoEncryption", "ar": "تشفير ريفو" },
        "RevoVault": { "en": "RevoVault", "ar": "خزنة ريفو" },
        "ImageSteganography": { "en": "ImageSteganography", "ar": "إخفاء البيانات بالصور" },
        "RevoHasher": { "en": "RevoHasher", "ar": "هاش ريفو" },
        "RevoAuth": { "en": "Revo Authenticator", "ar": "مصادق ريفو" },
        "RevoZero": { "en": "RevoZero", "ar": "ريفو زيرو" },

        "YouTubeDownloader": { "en": "YouTubeDownloader", "ar": "تحميل من يوتيوب" },
        "TikTokDownloader": { "en": "TikTokDownloader", "ar": "تحميل من تيك توك" },
        "InstagramDownloader": { "en": "InstagramDownloader", "ar": "تحميل من انستغرام" },
        "XDownloader": { "en": "XDownloader", "ar": "تحميل من إكس" },

        "CurrencyConverter": { "en": "CurrencyConverter", "ar": "محول العملات" },
        "UnitConverter": { "en": "UnitConverter", "ar": "محول الوحدات" },
        "ImageConverter": { "en": "ImageConverter", "ar": "محول الصور" },
        "PDFConverter": { "en": "PDFConverter", "ar": "محول PDF" },
        "AudioConv": { "en": "AudioConv", "ar": "محول الصوتيات" },
        "MarkdownEditor": { "en": "MarkdownEditor", "ar": "محرر ماركداون" },
        "CodeFormatter": { "en": "CodeFormatter", "ar": "منسق الأكواد" },

        "RevoSnake": { "en": "RevoSnake", "ar": "ثعبان ريفو" },
        "Tetris": { "en": "Tetris", "ar": "تتريس" },
        "Chess": { "en": "Chess", "ar": "شطرنج" },
        "TicTacToe": { "en": "TicTacToe", "ar": "إكس أو" },

        "Add a new task": { "en": "Add a new task", "ar": "أضف مهمة جديدة" },
        "Add": { "en": "Add", "ar": "إضافة" },
        "Completed": { "en": "Completed", "ar": "مكتملة" },
        "To-Do": { "en": "To-Do", "ar": "قيد التنفيذ" },
        "All": { "en": "All", "ar": "الكل" },

        // Footer Links
        "Privacy Policy": { "en": "Privacy Policy", "ar": "سياسة الخصوصية" },
        "Terms of Use": { "en": "Terms of Use", "ar": "شروط الاستخدام" },
        "License": { "en": "License", "ar": "الرخصة" },
        "Crafted by Revo Team": { "en": "Crafted by Revo Team", "ar": "صنع بواسطة فريق ريفو" }
    };

    export type Language = 'ar' | 'en' | 'es' | 'fr' | 'zh' | 'hi' | 'pt' | 'ru' | 'id' | 'de' | 'ja' | 'ko';

    export const getTranslator = (language: Language) => (key: string) => {
        if (DICTIONARY[key] && DICTIONARY[key][language]) {
            return DICTIONARY[key][language];
        }
        // Fallback to English if translation is not available
        if (DICTIONARY[key] && DICTIONARY[key]['en']) {
            return DICTIONARY[key]['en'];
        }
        return key; // Return the key itself if no translation is found
    };
