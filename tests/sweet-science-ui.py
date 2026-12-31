"""V7 current checkpoint: actual browser test of weekly scheduling and Quick Fight."""
import json, os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("CHROME","/usr/bin/chromium"),args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True)
    errors=[]
    page.on("pageerror",lambda exc:errors.append(str(exc)))
    page.goto(os.getenv("URL","http://127.0.0.1:4187"))
    def hit(a): page.locator(f'[data-action="{a}"]').first.tap(timeout=8000)
    def field(a,v): page.locator(f'[data-field="{a}"]').first.select_option(str(v))
    def state(): return json.loads(page.evaluate("localStorage['legacy.career']"))
    hit("new");hit("start");hit("tab1")
    assert page.locator(".week-grid label").count()==7
    day=state()["day"]
    field("weeklyPreset",1);field("weeklyIntensity",0);field("weekSlot0",0)
    assert state()["day"]==day
    page.wait_for_timeout(250)
    page.screenshot(path="/tmp/boxing-v7-week.png")
    hit("advanceWeek"); assert state()["day"]==day+7
    page.reload();hit("gym");hit("tab1")
    assert state()["weeklyPlan"]["lastDay"]==day+7
    hit("tab2");hit("sign")
    assert not state()["contract"]
    assert page.get_by_text("Fight Agreement").is_visible()
    hit("signBack");assert not state()["contract"]
    hit("sign");hit("signConfirm");assert state()["contract"]
    hit("desk-fightcard");assert page.get_by_text("Fight Card").is_visible()
    hit("tab0");hit("tab1");hit("desk-team");assert page.get_by_text("Staf profesional").is_visible()
    hit("tab4");hit("desk-lifestyle")
    assert page.get_by_text("Personal brand").is_visible()
    hit("tab5");hit("desk-nickname");hit("drow1");hit("dnickname")
    assert state()["plus"]["nickname"]=="The Highlander"
    hit("home");hit("quick");hit("fight");hit("fast")
    page.wait_for_timeout(450);page.screenshot(path="/tmp/boxing-v7-fight.png")
    page.set_viewport_size({"width":740,"height":360})
    session=page.context.new_cdp_session(page)
    points=[]
    for key in [".stick",'[data-key="6"]']:
        box=page.locator(key).bounding_box()
        points.append(dict(x=box["x"]+box["width"]*.7,y=box["y"]+box["height"]*.5,id=len(points)))
    session.send("Input.dispatchTouchEvent",dict(type="touchStart",touchPoints=points))
    assert page.locator(".held").count()==1
    session.send("Input.dispatchTouchEvent",dict(type="touchEnd",touchPoints=[]))
    page.keyboard.press("Escape");hit("home")
    snapshot=state()
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    page.wait_for_function("!!navigator.serviceWorker.controller", timeout=10000)
    page.context.set_offline(True);page.reload();hit("gym")
    assert state()==snapshot
    assert not errors,errors
    browser.close()
    print("Mobile landscape 844×390: schedule, advance, save/reload, Quick Fight loaded; zero JS errors")
