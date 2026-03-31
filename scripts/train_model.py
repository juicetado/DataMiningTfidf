import json
import pathlib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score

DATA_PATH = pathlib.Path('Training_Essay_Data.csv')
MODEL_PATH = pathlib.Path('server/model.json')

if not DATA_PATH.exists():
    raise SystemExit(f'Dataset not found: {DATA_PATH}')

print('Loading data...')
df = pd.read_csv(DATA_PATH)

if 'text' not in df.columns or 'generated' not in df.columns:
    raise SystemExit('Expected columns: text, generated')

texts = df['text'].astype(str).tolist()
labels = df['generated'].astype(int).tolist()

X_train, X_test, y_train, y_test = train_test_split(
    texts, labels, test_size=0.2, random_state=42, stratify=labels
)

vectorizer = TfidfVectorizer(
    lowercase=True,
    ngram_range=(1, 2),
    max_features=20000,
    min_df=2
)

print('Vectorizing...')
X_train_vec = vectorizer.fit_transform(X_train)
X_test_vec = vectorizer.transform(X_test)

print('Training model...')
model = LogisticRegression(max_iter=200, n_jobs=None)
model.fit(X_train_vec, y_train)

print('Evaluating...')
preds = model.predict(X_test_vec)
probs = model.predict_proba(X_test_vec)[:, 1]
metrics = {
    'accuracy': float(accuracy_score(y_test, preds)),
    'f1': float(f1_score(y_test, preds)),
    'roc_auc': float(roc_auc_score(y_test, probs)),
    'samples': int(len(texts))
}

print('Metrics:', metrics)

vocab = {term: int(index) for term, index in vectorizer.vocabulary_.items()}

export = {
    'type': 'tfidf_logreg',
    'ngram_range': [1, 2],
    'lowercase': True,
    'token_pattern': r'(?u)\\b\\w\\w+\\b',
    'idf': vectorizer.idf_.tolist(),
    'vocab': vocab,
    'coef': model.coef_[0].tolist(),
    'intercept': float(model.intercept_[0]),
    'metrics': metrics
}

MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
MODEL_PATH.write_text(json.dumps(export))
print(f'Model saved to {MODEL_PATH}')
