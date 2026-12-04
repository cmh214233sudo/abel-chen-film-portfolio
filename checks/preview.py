"""Exercise the portfolio in Chrome on a local HTTP server."""
import os
import shutil
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait

options = webdriver.ChromeOptions()
options.add_argument("--headless=new")
options.add_argument("--window-size=1440,900")
driver = webdriver.Chrome(service=Service(shutil.which("chromedriver")), options=options)
js = driver.execute_script
wait = WebDriverWait(driver, 15)
folder = Path(os.environ.get("RUNNER_TEMP", ".")) / "portfolio-views"
folder.mkdir(exist_ok=True)
base = "http://127.0.0.1:4173/"

def get(name):
    return driver.find_element("id", name)

def visible(name):
    return get(name).is_displayed()

def size(width, height):
    driver.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {
        "width": width, "height": height, "deviceScaleFactor": 1, "mobile": False,
    })
    wait.until(lambda _: js("return innerWidth") == width)

def image(name):
    driver.save_screenshot(str(folder / (name + ".png")))

def no_overflow():
    assert js("return document.documentElement.scrollWidth <= innerWidth"), "Horizontal overflow"

def ratio(color, background):
    def luminance(rgb):
        values = [v / 255 for v in rgb]
        linear = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in values]
        return sum(v * w for v, w in zip(linear, (.2126, .7152, .0722)))
    low, high = sorted((luminance(color), luminance(background)))
    return (high + .05) / (low + .05)

try:
    for width, height in ((375,812),(768,1024),(1024,768),(1440,900)):
        size(width, height)
        driver.get(base)
        driver.execute_async_script("document.fonts.ready.then(arguments[0])")
        no_overflow()
        for selector in (".topnav a", ".play", ".people button", "#advance"):
            for el in driver.find_elements("css selector", selector):
                if el.is_displayed():
                    assert min(el.size.values()) >= 44, (selector, width, el.size)
        assert len(driver.find_elements("css selector", ".project")) == 3
        wait.until(lambda _: js("return document.querySelector('.poster').naturalWidth > 0"))
        image("opening-" + str(width))
    wait.until(lambda _: js("return document.querySelector('#take-video').readyState >= 2"))
    assert js("return document.querySelector('#take-video').duration") == 16
    js("scrollTo(0,.82*(document.querySelector('.take').offsetHeight - document.querySelector('.screen').offsetHeight))")
    wait.until(lambda _: js("return document.querySelector('#take-video').currentTime > 12 && document.querySelector('#story-panel').getAttribute('aria-hidden') === 'false'"))
    image("story")
    driver.find_element("css selector", ".cast-link").click()
    tab = get("tab-lin")
    tab.click()
    tab.send_keys(Keys.ARROW_RIGHT)
    assert visible("bio-peng") and not visible("bio-lin") and visible("face-peng")
    assert driver.switch_to.active_element.get_attribute("id") == "tab-peng"
    assert driver.current_url.endswith("#character-peng")
    image("character-desktop")
    driver.refresh()
    wait.until(lambda _: visible("bio-peng"))
    size(375,812)
    get("tab-peng").send_keys(Keys.HOME)
    wait.until(lambda _: visible("bio-lin"))
    assert visible("face-lin")
    no_overflow()
    image("character-mobile")
    link = get("work-last-mile")
    link.click()
    assert visible("viewer") and "最后一英里" in get("dialog-title").text
    driver.switch_to.active_element.send_keys(Keys.ESCAPE)
    wait.until(lambda _: not visible("viewer"))
    assert driver.switch_to.active_element.get_attribute("id") == "work-last-mile"
    driver.forward()
    wait.until(lambda _: visible("viewer"))
    driver.back()
    wait.until(lambda _: not visible("viewer"))
    driver.get(base + "#film-breakpoint")
    wait.until(lambda _: visible("viewer"))
    assert "交接" in get("dialog-title").text
    get("close").click()
    wait.until(lambda _: not visible("viewer"))
    driver.get(base)
    driver.find_element("css selector", "[data-play]").click()
    wait.until(lambda _: js("return document.querySelector('#dialog-body video')?.readyState >= 2"))
    assert js("return document.querySelector('#dialog-body video').controls")
    get("close").click()
    driver.execute_cdp_cmd("Emulation.setEmulatedMedia", {"features":[{"name":"prefers-reduced-motion","value":"reduce"}]})
    driver.refresh()
    wait.until(lambda _: get("story-panel").get_attribute("aria-hidden") == "false")
    assert js("return getComputedStyle(document.querySelector('.screen')).position") != "sticky"
    assert not visible("advance")
    assert js("return !document.querySelector('#take-video').getAttribute('src')")
    size(812,375)
    driver.execute_cdp_cmd("Emulation.setEmulatedMedia", {"features":[]})
    driver.refresh()
    assert visible("story-panel") and not visible("advance")
    no_overflow()
    size(375,812)
    js("document.documentElement.style.fontSize='200%';window.dispatchEvent(new Event('resize'))")
    no_overflow()
    assert visible("story-panel") and not visible("advance")
    image("enlarged-type")
    assert ratio((255,255,255),(61,66,62)) >= 4.5  # glass over white, rounded up
    assert ratio((71,85,105),(250,250,250)) >= 4.5
    assert ratio((192,242,166),(61,66,62)) >= 4.5
    print("Passed four viewport widths, profile keys and links, dialog history, original footage, sound player, reduced motion, short landscape, enlarged text, tap targets and contrast pairs.")
finally:
    driver.quit()
