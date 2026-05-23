import docx
import json
import re
import os

def parse_docx(filepath):
    doc = docx.Document(filepath)
    data = {}
    current_applicant = None
    current_text = []
    
    # Pattern to match applicant ID: LM + 4 digits (e.g. LM1234)
    # The user said "1XXX", so we look for exactly 4 digits where the first is 1?
    # User said "LM1XXX where XXX is the applicant number".
    # Sometimes it might just be "LM 1234" or "LM1234". Let's match "LM\s*(1\d{3})"
    pattern = re.compile(r'^LM\s*(1\d{3})\s*$', re.IGNORECASE)
    
    for para in doc.paragraphs:
        text = para.text.strip()
        if not text:
            continue
            
        match = pattern.match(text)
        if match:
            # Save previous if exists
            if current_applicant:
                data[current_applicant] = "\n\n".join(current_text)
                
            current_applicant = match.group(1) # This will be the "1XXX" part
            current_text = []
        else:
            if current_applicant:
                current_text.append(text)
                
    # Save the last one
    if current_applicant:
        data[current_applicant] = "\n\n".join(current_text)
        
    return data

if __name__ == "__main__":
    filepath = "essays.docx"
    try:
        essays = parse_docx(filepath)
        print(f"Found {len(essays)} applicant essays.")
        
        # We might want to see the first few IDs
        print("First few IDs:", list(essays.keys())[:10])
        
        with open("public/essays.json", "w", encoding="utf-8") as f:
            json.dump(essays, f, ensure_ascii=False, indent=2)
        print("Successfully written to public/essays.json")
    except Exception as e:
        print(f"Error parsing document: {e}")
