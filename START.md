# Foresee · تشغيل المشروع
استخدم Python 3.12 و Node 24. من مجلد المشروع افتح طرفيتين.
## الطرفية الأولى
```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app
```
## الطرفية الثانية
```bash
npm ci
npm run build
HOST=127.0.0.1 node .output/server/index.mjs
```
افتح http://127.0.0.1:3000 ثم شغّل الآلة. بعد التثبيت والبناء يكفي تكرار آخر أمر من كل طرفية مع تفعيل البيئة أولاً.
للاختبار في طرفية ثالثة شغّل `.venv/bin/python backend/check.py`.
لإعادة التدريب محلياً شغّل `.venv/bin/python backend/train.py` ثم أعد تشغيل خدمة بايثون. استخدم ملفات joblib الموثوقة فقط.
## النشر
Deploy backend as a Python web service with backend as root, pip install -r requirements.txt and python -m uvicorn main:app --host 0.0.0.0 --port $PORT. Set MODEL_URL on the Nuxt server to the service HTTPS origin without a trailing slash and redeploy the modified Nuxt project. Protect the public endpoint against excessive traffic before public use.
## حدود العرض
نوع المنتج M افتراضي. نسبة الاهتراء مضروبة في 2.5 لتحويلها إلى دقائق افتراضية. النموذج يصنف الحالة الحالية فقط. الدرجة غير معايرة. قد تتجاوز المحاكاة نطاق التدريب. التشخيص المحتمل غير مؤكد.
TWF tool wear, OSF overstrain, PWF power, HDF heat dissipation, RNF random.
Dataset AI4I 2020 Predictive Maintenance Dataset, S. Matzka, UCI, https://doi.org/10.24432/C5HS5C CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
Frontend based on https://github.com/moneeraldakkak/predicting-machine commit 54e7337. This guide supersedes the original simulation setup.
