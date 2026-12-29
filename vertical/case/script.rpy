define config.name = "月落洼"
define config.save_directory = "Yueluowa-Portrait-Knives-v1"
define vp_cover = "map1.png"
define vp_series = "时珞庄案     /     侦探手记"
define vp_chapter = "第 二 章     ·     林 中 人"
define vp_subtitle = "循着门外的脚印，走到小山背后。"
define vp_start = "开始调查"
define y_data = json.loads(renpy.file("slice.json").read().decode("utf-8"))
define y_cards = y_data["cards"]
define y_people = y_data["witnesses"]
define y_rooms = y_data["rooms"]
define y_links = y_data["matches"]
define y_tabs = ("现场", "问话", "比对", "手记")
define y_leads = {"knife":"灶前的刀架", "water":"墙边的暖壶", "cup":"扫帚旁的簸箕", "chef":"砧板上的半块红薯", "hill":"树根旁的人", "stone":"脚边的草丛"}
define y_voice = Character("y_name", dynamic=True)
default y_found = ()
default y_solved = ()
default y_pair = ()
default y_tab = 0
default y_room = 0
default y_person = 0
default y_note = ""
default y_name = ""
default y_wrong = False

init -5 python:
    import json

init python:
    def y_face(i, memory=False, mood=None):
        w = y_people[i]
        outfit = w["frame"] // 3 if memory else 0
        if mood is None:
            mood = w["frame"] % 3 if memory else 0
        return "ylw_%s outfit%d brow%d eyes%d nose%d mouth%d" % (w["id"], outfit, mood, mood, mood, mood)

    def y_prompt():
        if len(y_solved) == len(y_links):
            return "两处疑点已核实。去手记中整理调查结论。"
        if "hill" not in y_found:
            return "巡丁在北坡叫你。先看清倒在树下的人。"
        if "knife" not in y_found:
            return "刀柄上的刻字，能在庄里找到来历吗？"
        if any("hill" in row[1:3] and i not in y_solved for i, row in enumerate(y_links)):
            return "到比对页，把两个现场的查验记录放在一起。"
        if y_people[0]["key"] not in y_found:
            return "向安梧出示刀架的速写，听听他看见了什么。"
        return "再把安梧的口供与厨房里的实物比一比。"

    def y_source(k):
        for room in y_rooms:
            if k in room[2]:
                return room[0]
        return next(w["bio"][0] for w in y_people if w["key"] == k)

    def y_compare(pair):
        if len(pair) == 2 and all(k in y_found for k in pair):
            return next((i for i, row in enumerate(y_links) if set(row[1:3]) == set(pair)), None)

screen y_map(i, pin=True):
    fixed:
        xysize (648, 286) clipping True
        $ site = y_rooms[i]
        $ offset = -int(4.72 * site[4]) + 151
        add ("map%d.png" % i) xysize (648, 472) ypos offset
        if pin:
            frame:
                pos (int(6.48 * site[3]), 151) anchor (0.5, 0.5)
                background Solid(vp_accent) padding (15, 8)
                text site[0] size 26 color "#fff2d2"

screen y_row(title, hint, act, active=False):
    button:
        xysize (648, 86)
        background Solid(vp_gold if active else "#223c36")
        hover_background Solid("#486459" if not active else "#efce95")
        action act
        fixed:
            text title pos (22, 0.5) yanchor 0.5 size 30 color (vp_dark if active else vp_paper)
            text hint pos (620, 0.5) anchor (1.0, 0.5) size 24 color (vp_dark if active else vp_gold)

screen y_hub():
    default hint_open = False
    use vp_page("林中人  /  调查", ("现场勘查","候问室","线索比对","侦探手记")[y_tab], 184):
        if y_tab == 0:
            use y_map(1)
            fixed:
                xysize (648, 100)
                text (y_prompt() if hint_open or len(y_solved)==2 else "核实北坡的发现，再向庄里人求证。") style "vp_small" xmaximum 470 yalign 0.5
                if len(y_solved)<2:
                    textbutton ("收起" if hint_open else "提示") style "vp_btn" xsize 154 align (1.0, 0.5) action ToggleScreenVariable("hint_open")
            use vp_rule()
            for i in (1, 0):
                $ room = y_rooms[i]
                $ tally = sum(k in y_found for k in room[2])
                use y_row(room[0], "查验   %d / %d   ›" % (tally,len(room[2])), Return(("site",i)))
            text ("收录 %d / 8     ·     推断 %d / 2" % (len(y_found),len(y_solved))) style "vp_small"
        elif y_tab == 1:
            text "分别询问。只有听完追问，才将口供写入手记。" style "vp_small"
            for i, w in enumerate(y_people):
                button:
                    xysize (648, 306) background Solid("#263f39") hover_background Solid("#39564c")
                    action Return(("person",i))
                    fixed:
                        add y_face(i) zoom 0.46 pos (0, 8)
                        vbox:
                            pos (226, 38) xsize 398 spacing 16
                            text w["bio"][0] size 39
                            text w["bio"][1] style "vp_small"
                            text ("重听口供  ›" if w["key"] in y_found else "出示速写  ›" if "knife" in y_found else "先听初述  ›") style "vp_tag"
        elif y_tab == 2:
            text ("这两条还不能单独坐实一件事。换一项记录再试。" if y_wrong else "从已取得的记录中选两项。再点一次可撤销。") style "vp_small"
            if len(y_found) < 2:
                text "还缺记录。先去现场或候问室走走。" style "vp_body"
            else:
                textbutton ("核对两条记录    %d / 2" % len(y_pair)) style "vp_main" xfill True sensitive (len(y_pair)==2) action (Return(("match",0)) if len(y_pair)==2 else None)
            if y_found:
                $ rows_count = (len(y_found)+1)//2
                grid 2 rows_count:
                    spacing 14
                    for k in y_found:
                        button:
                            xysize (317,136)
                            background Solid(vp_gold if k in y_pair else "#253e39")
                            hover_background Solid("#efce95" if k in y_pair else "#486459")
                            action Return(("pick",k))
                            vbox:
                                pos (17,15) spacing 5
                                text y_source(k) size 23 color (vp_dark if k in y_pair else vp_gold)
                                text y_cards[k][0] size 28 color (vp_dark if k in y_pair else vp_paper)
                    if len(y_found)%2:
                        null width 317 height 136
        else:
            if len(y_solved)==len(y_links):
                textbutton "整理调查结论" style "vp_main" xfill True action Return(("end",0))
            text ("推断    %d / 2" % len(y_solved)) style "vp_tag"
            for i in y_solved:
                use y_row(y_links[i][3],"重读  ›",Return(("result",i)))
            text ("物证与口供    %d / 8" % len(y_found)) style "vp_tag"
            for k in reversed(y_found):
                use y_row(y_cards[k][0],y_source(k),Return(("note",k)))
            if not y_found:
                text "手记还是空的。查验现场后，记录会留在这里。" style "vp_small"
    hbox:
        pos (vp_pad, 1128) spacing 8
        for i, name in enumerate(y_tabs):
            textbutton name style "vp_btn" xysize (156, 92) selected (i==y_tab) action Return(("tab",i))

screen y_search(i):
    $ place = y_rooms[i]
    use vp_page("勘查  /  现场", place[0]):
        use y_map(i)
        text place[1] style "vp_body"
        for key in place[2]:
            use y_row(y_leads[key], "重读  ›" if key in y_found else "查验  ›", Return(key))
    textbutton "返回调查" style "vp_btn" pos (vp_pad, 1128) xysize (648, 92) action Return(None)

screen y_document(k, result=False):
    $ title, body = y_links[k][3:5] if result else y_cards[k]
    use vp_page("调查  /  推断" if result else "记录  /  " + y_source(k), title):
        if result:
            for c in y_links[k][1:3]:
                text (y_source(c) + "   /   " + y_cards[c][0]) style "vp_tag"
        elif k in y_rooms[0][2] + y_rooms[1][2]:
            use y_map(0 if k in y_rooms[0][2] else 1)
        else:
            $ actor = next(i for i,w in enumerate(y_people) if w["key"] == k)
            add y_face(actor, True) zoom 0.46 xalign 0.5
        use vp_rule()
        text body style "vp_body"
    textbutton "收起记录" style "vp_main" pos (vp_pad,1128) xysize (648,92) action Return()

screen y_interview(i, asking=False):
    $ w = y_people[i]
    add Solid(vp_dark)
    use vp_tools("出示  /  完整的刀架" if asking else "问话  /  候问室")
    add Solid("#233f38") pos (vp_pad, 162) xysize (648, 470)
    add y_face(i,False,2 if asking else 0) xalign 0.5 ypos 165 zoom 0.72
    text w["bio"][0] style "vp_h1" pos (vp_pad, 660)
    text ("提起「%s」" % w["word"] if asking else w["bio"][1]) style "vp_tag" pos (vp_pad, 740)
    viewport:
        pos (vp_pad, 798) xysize (648, 204 if asking else 286)
        draggable True mousewheel True
        text (w["react"] if asking else w["intro"]) style "vp_body" xsize 648
    if asking:
        textbutton w["ask"] style "vp_main" pos (vp_pad, 1012) xysize (648, 106) action Return(True)
        textbutton "暂且不追问" style "vp_link" pos (vp_pad, 1130) xysize (648, 88) action Return(False)
    else:
        use vp_pair("回候问室",Return(False), "重听口供" if w["key"] in y_found else "出示刀架速写" if "knife" in y_found else "尚缺物证",Return(True) if "knife" in y_found else None)

screen y_close():
    use vp_page("侦探手记  /  本段完", "北坡的刀从哪里来"):
        text "你把两张速写和安梧的口供夹在一起。" style "vp_small"
        for row in y_links:
            use vp_rule()
            text row[3] style "vp_tag"
            text row[4] style "vp_body"
        text "下一步，沿石屋前的小路寻找另一间厨房。" style "vp_tag"
        text "本次移植到此为止。可以回去补问，或重读手记。" style "vp_small"
    use vp_pair("继续调查",Return(False),"回到标题",Return(True))

label start:
    scene expression Solid(vp_dark)
    show expression Transform("map0.png", xysize=(648,472)) as field at y_map_position
    $ vp_locale = "时珞庄  /  前情"
    $ save_name = "时珞庄 · 前情"
    "你是受女佣李妈所托、来庄里找人的侦探。她要找的安梧今早回来了，他的叔叔、庄主安季奚却死在了餐厅。"
    "课堂里坐过的五个年轻人都还在庄里。三号房住着庄主的养子睿司，五号房的伍艾菲常跟着管家老张学做菜。"
    show expression Transform("map1.png", xysize=(648,472)) as field at y_map_position
    $ vp_locale = "第二章  /  林中人"
    $ y_intro = y_data["chapter"][1]
    "[y_intro]"
    hide field
    jump y_board

transform y_map_position:
    xalign 0.5 ypos 202

transform y_stage:
    xalign 0.5 ypos 161 zoom 0.90

label y_board:
    $ save_name = "林中人 · %s · %d 份记录" % (y_tabs[y_tab], len(y_found))
    call screen y_hub
    $ y_act, y_arg = _return
    if y_act == "tab":
        $ y_tab = y_arg
        $ y_wrong = False
    elif y_act == "site":
        $ y_room = y_arg
        jump y_site
    elif y_act == "person":
        $ y_person = y_arg
        jump y_talk
    elif y_act == "note" and y_arg in y_found:
        call screen y_document(y_arg)
    elif y_act == "pick" and y_arg in y_found:
        $ y_wrong = False
        if y_arg in y_pair:
            $ y_pair = tuple(k for k in y_pair if k != y_arg)
        else:
            $ y_pair = y_pair[-1:] + (y_arg,)
    elif y_act == "match":
        $ y_result = y_compare(y_pair)
        $ y_wrong = y_result is None
        if not y_wrong:
            if y_result not in y_solved:
                $ y_solved += (y_result,)
            $ y_pair = ()
            call screen y_document(y_result, True)
    elif y_act == "result" and y_arg in y_solved:
        call screen y_document(y_arg, True)
    elif y_act == "end" and len(y_solved) == len(y_links):
        call screen y_close
        if _return:
            return
    jump y_board

label y_site:
    $ save_name = "现场 · " + y_rooms[y_room][0]
    call screen y_search(y_room)
    if _return not in y_rooms[y_room][2]:
        jump y_board
    $ y_note = _return
    if y_note not in y_found:
        $ y_found += (y_note,)
    call screen y_document(y_note)
    jump y_site

label y_talk:
    $ y_w = y_people[y_person]
    $ y_name = y_w["bio"][0]
    $ save_name = "问话 · " + y_name
    call screen y_interview(y_person)
    if not _return or "knife" not in y_found:
        jump y_board
    if y_w["key"] not in y_found:
        call screen y_interview(y_person, True)
        if not _return:
            jump y_board
    $ vp_locale = "回忆  /  " + y_w["word"]
    $ save_name = "回忆 · " + y_name
    show expression y_face(y_person, True) as witness at y_stage
    $ y_lines = y_w["reply"].split("\n")
    $ y_cursor = 0
    while y_cursor < len(y_lines):
        $ y_line = y_lines[y_cursor]
        y_voice "[y_line]"
        $ y_cursor += 1
    hide witness
    if y_w["key"] not in y_found:
        $ y_found += (y_w["key"],)
    $ vp_locale = "候问室"
    call screen y_document(y_w["key"])
    jump y_board
