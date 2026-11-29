<?php
/* ===== إعدادات Sprechrunde ===== */

/* طريقة إرسال الإيميل:
   'mail' = دالة mail() في الاستضافة (الأسهل، وقد تصل الرسائل للبريد المزعج)
   'smtp' = خادم SMTP (الأفضل والأضمن، مثل Gmail أو Brevo أو Resend أو بريد استضافتك)
   'log'  = للتجربة فقط: يكتب الرمز في data/mail.log بدل إرساله. لا تستعمله على موقع حقيقي! */
const MAIL_MODE      = 'mail';
const MAIL_FROM      = 'no-reply@example.com';   // غيّره إلى إيميل من نطاقك
const MAIL_FROM_NAME = 'Sprechrunde';

/* إعدادات SMTP (إذا اخترت 'smtp') */
const SMTP_HOST     = 'smtp.example.com';
const SMTP_PORT     = 465;          // 465 = SSL ، 587 = STARTTLS
const SMTP_USER     = '';
const SMTP_PASS     = '';
const SMTP_STARTTLS = true;         // يُستعمل مع المنفذ 587

const SESSION_DAYS = 30;            // مدة بقاء الدخول على الجهاز
const DATA_DIR     = __DIR__ . '/data';   // مجلد قاعدة البيانات (يُنشأ تلقائياً ومحمي)
