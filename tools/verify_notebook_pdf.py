"""Inspect and render the generated notebook regression fixture."""
from pathlib import Path
import pymupdf as fitz

root = Path(__file__).resolve().parents[1]
folder = root / 'tmp' / 'pdfs'
doc = fitz.open(folder / 'notebook-qa.pdf')
text = '\n'.join(page.get_text() for page in doc)
for phrase in ['Why is the leaf kept in darkness for 48 hours?', 'To remove chlorophyll.',
               'H₂O + CO₂ → glucose; ¹²C; λ = 2 cm', '<b>Plain learner text</b>']:
    assert phrase in text, repr(phrase)
for index, page in enumerate(doc):
    for word in page.get_text('words'):
        assert 45 <= word[0] <= word[2] <= page.rect.width - 35, word
        assert 35 <= word[1] <= word[3] <= page.rect.height - 15, word
    page.get_pixmap(matrix=fitz.Matrix(1.2, 1.2)).save(folder / f'notebook-qa-{index + 1}.png')
print(f'Validated {len(doc)} PDF pages: answers, symbols, page bounds and rendered images.')
