# Portrait starter for Ren'Py 8.5. Configure the title and content in your own script.
define config.screen_width = 720
define config.screen_height = 1280
define config.check_conflicting_properties = True
define config.window = "hide"
define config.history_length = 120
define config.thumbnail_width = 108
define config.thumbnail_height = 192
define config.game_menu_action = ShowMenu("vp_files")
define vp_font = FontGroup().add("DejaVuSans.ttf", 0x00b7, 0x00b7).add("DejaVuSans.ttf", 0x203a, 0x203a).add("SourceHanSansLite.ttf", 0, 0x10ffff)
define vp_dark = "#122523"
define vp_gold = "#e4bd7d"
define vp_paper = "#f1e6ce"
define vp_hint = "#afc5bc"
define vp_accent = "#a74732"
define vp_pad = 36
define vp_top = 44
define vp_bottom = 60
default vp_locale = "正文"

style default:
    font vp_font
    color vp_paper
    size 32
    language "unicode"
    line_spacing 9
style vp_btn is button:
    background "#253e39"
    hover_background "#395750"
    selected_background vp_gold
    insensitive_background "#1b2f2d"
    padding (14, 6)
    yminimum 86
style vp_btn_text:
    align (0.5, 0.5)
    size 30
    textalign 0.5
    line_spacing 3
    selected_color vp_dark
    insensitive_color "#74827a"
style vp_main is vp_btn:
    background vp_gold
    hover_background "#f1d69c"
style vp_main_text is vp_btn_text:
    color vp_dark
    bold True
style vp_link is vp_btn:
    background None
    hover_background "#ffffff12"
    yminimum 82
    padding (4, 4)
style vp_link_text is vp_btn_text:
    size 27
    color vp_hint
style vp_tag:
    color vp_gold
    size 25
    line_spacing 2
style vp_h1:
    size 48
    bold True
    line_spacing 4
style vp_body:
    size 32
    line_spacing 12
style vp_small:
    size 26
    color vp_hint
    line_spacing 6

screen vp_rule():
    add Solid("#557165") xysize (648, 2)

screen vp_tools(caption):
    fixed:
        pos (vp_pad, vp_top) xysize (648, 92)
        text caption style "vp_tag" yalign 0.5 xmaximum 280
        hbox:
            xalign 1.0 spacing 2
            textbutton "回退" style "vp_link" xsize 110 action Rollback()
            textbutton "回看" style "vp_link" xsize 110 action ShowMenu("vp_history")
            textbutton "存读" style "vp_link" xsize 110 action ShowMenu("vp_files")
        add Solid("#537067") xysize (648, 2) yalign 1.0

# Header, scrollable body and a reserved bottom area for touch controls.
screen vp_page(caption, heading, bottom=188):
    add Solid(vp_dark)
    use vp_tools(caption)
    text heading style "vp_h1" pos (vp_pad, 164)
    viewport:
        pos (vp_pad, 256) xysize (648, 1280 - 256 - bottom)
        draggable True mousewheel True
        vbox:
            xsize 648 spacing 18
            transclude

screen vp_pair(left, left_action, right, right_action):
    hbox:
        pos (vp_pad, 1280 - vp_bottom - 92) spacing 16
        textbutton left style "vp_btn" xysize (234, 92) action left_action
        textbutton right style "vp_main" xysize (398, 92) sensitive (right_action is not None) action right_action

label main_menu:
    call screen main_menu
    return

screen main_menu():
    tag menu
    add Solid(vp_dark)
    text vp_series style "vp_tag" pos (vp_pad, 85)
    add Solid(vp_gold) pos (vp_pad, 146) xysize (60, 5)
    text config.name style "vp_h1" size 80 pos (vp_pad, 180) xmaximum 648
    if vp_cover:
        add vp_cover pos (vp_pad, 340) xysize (648, 472)
    else:
        add Solid("#203e38") pos (vp_pad, 340) xysize (648, 472)
        text vp_chapter size 54 align (0.5, 0.44) color vp_gold
    text vp_chapter style "vp_tag" pos (vp_pad, 855)
    text vp_subtitle style "vp_body" pos (vp_pad, 913) xmaximum 648
    textbutton vp_start style "vp_main" pos (vp_pad, 1012) xysize (648, 94) action Start()
    hbox:
        pos (vp_pad, 1128) spacing 16
        textbutton "读取进度" style "vp_btn" xysize (316, 90) action ShowMenu("vp_files")
        textbutton "退出" style "vp_btn" xysize (316, 90) action Quit(confirm=False)

screen say(who, what):
    use vp_tools(vp_locale)
    window:
        id "window"
        anchor (0, 0) pos (0, 744) xysize (720, 536)
        background Solid("#102321fa")
        padding (0, 0)
        fixed:
            add Solid(vp_gold) xysize (648, 3) xpos vp_pad
            if who:
                text who id "who" style "vp_tag" size 31 pos (vp_pad, 32)
            else:
                text "旁白" style "vp_tag" pos (vp_pad, 32)
            viewport:
                pos (vp_pad, 94) xysize (648, 306)
                draggable True mousewheel True
                text what id "what" style "vp_body" xsize 648
            text "轻触继续  ›" style "vp_small" pos (684, 432) xanchor 1.0

screen choice(items):
    add Solid("#0b1714b0") pos (0, 140) xysize (720, 1140)
    use vp_tools(vp_locale)
    viewport:
        pos (vp_pad, 560) xysize (648, 642)
        mousewheel True draggable True
        vbox:
            spacing 18 xsize 648
            for option in items:
                textbutton option.caption style "vp_btn" xfill True action option.action

screen vp_files():
    tag menu
    add Solid(vp_dark)
    key "game_menu" action Return()
    text "存读进度" style "vp_h1" pos (vp_pad, 90)
    text "三个独立存档位" style "vp_small" pos (vp_pad, 176)
    vbox:
        pos (vp_pad, 248) spacing 20
        for n in (1, 2, 3):
            $ exists = FileLoadable(n, page=1)
            $ save_action = FileSave(n, page=1, confirm=False, action=Notify("已保存"))
            $ load_action = FileLoad(n, page=1, confirm=False)
            fixed:
                xysize (648, 254)
                add Solid("#1d3430")
                text ("0%d     " % n + FileTime(n, "%Y / %m / %d     %H:%M", empty="空白", page=1)) style "vp_tag" pos (24, 18)
                text FileSaveName(n, page=1) style "vp_small" pos (24, 72) xmaximum 600
                hbox:
                    pos (20, 145) spacing 16
                    if not main_menu:
                        textbutton ("覆盖" if exists else "保存") style "vp_btn" xysize (296, 88) action (Confirm("覆盖已有进度？", save_action) if exists else save_action)
                    textbutton "读取" style "vp_btn" xysize ((608 if main_menu else 296), 88) action (None if not exists else load_action if main_menu else Confirm("读取后将放弃未保存的进度。", load_action))
    if main_menu:
        textbutton "返回标题" style "vp_main" pos (vp_pad,1128) xysize (648,92) action Return()
    else:
        use vp_pair("返回", Return(), "回到标题", Confirm("回到标题将放弃未保存的进度。", MainMenu(confirm=False)))

screen vp_history():
    tag menu
    key "game_menu" action Return()
    add Solid(vp_dark)
    text "对话回看" style "vp_h1" pos (vp_pad, 90)
    viewport:
        pos (vp_pad, 200) xysize (648, 856)
        mousewheel True draggable True yinitial 1.0
        vbox:
            xsize 648 spacing 18
            if not _history_list:
                text "还没有对话。" style "vp_small"
            for entry in _history_list:
                text (entry.who or "旁白") style "vp_tag" substitute False
                text renpy.filter_text_tags(entry.what, allow=[]) style "vp_body" substitute False
                use vp_rule()
    textbutton "返回" style "vp_main" pos (vp_pad, 1128) xysize (648, 92) action Return()

screen confirm(message, yes_action, no_action):
    modal True
    zorder 200
    key "game_menu" action no_action
    add Solid("#071412d9")
    frame:
        align (0.5, 0.5) background Solid("#223c36") padding (36, 42)
        vbox:
            spacing 36 xsize 568
            text message style "vp_body"
            hbox:
                spacing 16
                textbutton "取消" style "vp_btn" xsize 276 action no_action
                textbutton "确定" style "vp_main" xsize 276 action yes_action

screen notify(message):
    zorder 250
    frame:
        align (0.5, 0.21) background Solid(vp_paper) padding (34, 18)
        text message color vp_dark size 28
    timer 1.4 action Hide("notify")
