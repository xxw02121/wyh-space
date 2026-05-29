import os

with open('1index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

style_start = 14  # line 15 (0-indexed)
style_end = 2334  # line 2335
script_start = 2963 # line 2964
script_end = 5234 # line 5235

css_content = lines[style_start+1:style_end]
js_content = lines[script_start+1:script_end]

html_top = lines[:style_start]
html_mid = lines[style_end+1:script_start]
html_bottom = lines[script_end+1:]

os.makedirs('css', exist_ok=True)
os.makedirs('js', exist_ok=True)

with open('css/style.css', 'w', encoding='utf-8') as f:
    f.writelines(css_content)

with open('js/main.js', 'w', encoding='utf-8') as f:
    f.writelines(js_content)

with open('1index.html', 'w', encoding='utf-8') as f:
    f.writelines(html_top)
    f.write('    <link rel="stylesheet" href="css/style.css">\n')
    f.writelines(html_mid)
    f.write('    <script src="js/main.js"></script>\n')
    f.writelines(html_bottom)
