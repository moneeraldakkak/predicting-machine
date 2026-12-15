from pathlib import Path
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.multioutput import MultiOutputClassifier
from sklearn.pipeline import make_pipeline
from sklearn.compose import make_column_transformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.metrics import confusion_matrix,roc_auc_score

root = Path(__file__).parent
df = pd.read_csv(root/'ai4i2020.csv').sort_values('UDI')
numeric = list(df.columns[3:8])
features = numeric + ['Type']
X = df[features]
y = df['Machine failure']
modes = df.iloc[:,9:]
threshold = 0.3733  # rounded out-of-fold threshold from supplied notebook

def pipeline(estimator):
    return make_pipeline(make_column_transformer(
        (make_pipeline(SimpleImputer(strategy='median'), StandardScaler()), numeric),
        (make_pipeline(SimpleImputer(strategy='most_frequent'), OneHotEncoder(handle_unknown='ignore')), ['Type'])
    ), estimator)

def forest(n, **kwargs):
    return RandomForestClassifier(n_estimators=n, min_samples_leaf=2,
        random_state=42, class_weight='balanced_subsample', n_jobs=2, **kwargs)

model = pipeline(forest(250, max_depth=10,max_features=0.7))
model.fit(X.iloc[:8000],y.iloc[:8000])
scores = model.predict_proba(X.iloc[8000:])[:,1]
print(confusion_matrix(y.iloc[8000:],scores>=threshold),roc_auc_score(y.iloc[8000:],scores),flush=True)
known = (df.index < 8000) & ~((y==1)&(modes.sum(axis=1)==0))
diagnosis = pipeline(MultiOutputClassifier(forest(300)))
diagnosis.fit(X.loc[known],modes.loc[known])
joblib.dump((model,diagnosis,threshold,features,list(modes)),root/'models.joblib',compress=3)
