from playwright.sync_api import sync_playwright
# palheta com seis cordas em onda: cores do app
bg='''<defs><radialGradient id="a" cx="0" cy="0" r="1"><stop stop-color="#2563eb" stop-opacity=".75"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></radialGradient><radialGradient id="b" cx="1" cy=".4" r=".8"><stop stop-color="#0d9488" stop-opacity=".7"/><stop offset="1" stop-color="#0d9488" stop-opacity="0"/></radialGradient><radialGradient id="c" cx=".2" cy="1" r=".8"><stop stop-color="#be185d" stop-opacity=".55"/><stop offset="1" stop-color="#be185d" stop-opacity="0"/></radialGradient></defs><rect width="108" height="108" fill="#080b14"/><rect width="108" height="108" fill="url(#a)"/><rect width="108" height="108" fill="url(#b)"/><rect width="108" height="108" fill="url(#c)"/>'''
h=[8,18,30,24,34,14]
bars=''.join(f'<rect x="{37+i*6.2}" y="{50-v/2}" width="3.4" height="{v}" rx="1.7" fill="url(#g)"/>' for i,v in enumerate(h))
fg='''<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5eead4"/><stop offset="1" stop-color="#7dd3fc"/></linearGradient></defs><path d="M54 84C44 77 27 57 27 42C27 29 39 24 54 24S81 29 81 42C81 57 64 77 54 84Z" fill="#ffffff" fill-opacity=".08" stroke="#ffffff" stroke-opacity=".35" stroke-width="1.5"/>'''+bars
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page()
    def r(path,body,n,view='0 0 108 108',alpha=False):
        g.set_viewport_size({'width':n,'height':n})
        g.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{n}" height="{n}" viewBox="{view}" style="display:block">{body}</svg>')
        g.screenshot(path=path,omit_background=alpha)
    res='android/app/src/main/res/drawable-nodpi/'
    r(res+'ic_bg.png',bg,432);r(res+'ic_fg.png',fg,432,alpha=True)
    for n in (192,512): r(f'web/icon-{n}.png',bg+fg,n,'12 12 84 84')
    r('logo/asc-academy.png',bg+fg,1024,'12 12 84 84')
    open('logo/asc-academy.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="12 12 84 84">{bg}{fg}</svg>')
