import pypdf

reader = pypdf.PdfReader('e:\\stankinRoutine\\ИДБ-25-05(01) (2) (1) (2).pdf')
for i, page in enumerate(reader.pages):
    print(f"--- PAGE {i} ---")
    print(page.extract_text())
