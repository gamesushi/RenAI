# 720 × 1280 portrait lab. Only portraits.rpy and art/ are needed by other projects.
define config.screen_width = 720
define config.screen_height = 1280
define config.check_conflicting_properties = True
define config.name = "月落洼 · 人物试镜"
define config.save_directory = "YLW-Portraits-Lab"
define config.has_sound = False
define config.has_music = False
define config.has_voice = False
define config.window = "hide"

style default:
    font "SourceHanSansLite.ttf"
    color "#f3e6c7"

style cast_button:
    background "#253634"
    hover_background "#4c6155"
    selected_background "#ccab70"
    padding (0, 0)
    ysize 72

style cast_button_text:
    size 29
    align (0.5, 0.5)
    color "#d6ddcc"
    selected_color "#142220"

default who = 3
default look = (0, 2, 1, 0, 0, 0)
define rows = (("衣装", "常服", "换装"), ("眉形", "自然", "舒展", "紧蹙"), ("眼神", "平视", "含笑", "睁大"), ("鼻部", "自然", "笑时", "紧张"), ("口形", "闭口", "微笑", "微张"), ("口罩", "取下", "戴上"))

init python:
    import os
    def cast_image(index, parts):
        attrs = ["outfit", "brow", "eyes", "nose", "mouth"]
        return " ".join([cast_tags[index]] + [k + str(v) for k, v in zip(attrs, parts)] + (["mask"] if index == 3 and parts[5] else []))

screen fitting():
    add Solid("#111e1d")
    add Solid("#283835") xpos 24 ypos 112 xsize 672 ysize 526
    text "月落洼   /   人物试镜" size 36 xpos 34 ypos 32
    textbutton "退出" style "cast_button" xpos 570 ypos 20 xsize 122 action Return()
    add cast_image(who, look) xalign 0.5 ypos 116 zoom 0.805
    hbox:
        xpos 28 ypos 652 spacing 6
        for i, name in enumerate(cast_names):
            textbutton name style "cast_button" xsize 128 action SetVariable("who", i)
    vbox:
        xpos 28 ypos 752 spacing 10
        for i, row in enumerate(rows):
            if i != 5 or who == 3:
                hbox:
                    spacing 8
                    text row[0] size 27 xsize 104 yalign 0.5 color "#c8ac7d"
                    for j, value in enumerate(row[1:]):
                        textbutton value style "cast_button" xsize (560 // (len(row)-1) - 8) selected (look[i] == j) action SetVariable("look", look[:i] + (j,) + look[i+1:])

label main_menu:
    jump start

label start:
    if os.environ.get("YLW_SMOKE"):
        show screen fitting
        $ renpy.pause(0.6, hard=True)
        $ renpy.screenshot(os.path.join(config.basedir, "before.png"))
        $ look = (1, 0, 2, 1, 2, 1)
        $ renpy.pause(0.6, hard=True)
        $ renpy.screenshot(os.path.join(config.basedir, "after.png"))
        # Render each source variant of every actor at least once.
        $ who = 0
        while who < len(cast_tags):
            $ look = (0, 0, 0, 0, 0, 0)
            $ renpy.pause(0.15, hard=True)
            $ look = (0, 1, 1, 1, 1, 0)
            $ renpy.pause(0.15, hard=True)
            $ look = (1, 2, 2, 2, 2, 0)
            $ renpy.pause(0.15, hard=True)
            $ who += 1
        $ renpy.quit()
    call screen fitting
    $ renpy.quit()
