testsuite global:
    before testcase:
        $ _test.timeout = 3.0
        $ _test.transition_timeout = 0.05
        if not screen "main_menu":
            run MainMenu(confirm=False)
    teardown:
        exit

init python:
    import os
    def shot(name):
        renpy.screenshot(os.path.join(config.basedir, name + ".png"))

testcase investigation:
    pause 0.1
    $ shot("title")
    click "开始调查"
    advance until screen "y_hub"
    pause 0.1
    $ shot("hub")
    click "问话"
    click "安梧"
    pause 0.1
    $ shot("locked")
    assert eval ("knife" not in y_found)
    assert not "出示刀架速写"
    click "回候问室"
    click "现场"
    click "小山北坡"
    click "树根旁的人"
    pause until screen "y_document"
    pause 0.1
    $ shot("note")
    assert eval ("hill" in y_found and y_note=="hill")
    click "收起记录"
    click "返回调查"
    click "厨房"
    pause 0.1
    $ shot("room")
    click "灶前的刀架"
    click "收起记录"
    click "墙边的暖壶"
    click "收起记录"
    click "返回调查"
    click "问话"
    pause 0.1
    $ shot("people")
    click "安梧"
    click "出示刀架速写"
    pause 0.1
    $ shot("prompt")
    click "暂且不追问"
    assert eval ("两把刀的厨房" not in y_found)
    click "安梧"
    click "出示刀架速写"
    click "你看到的那间厨房"
    pause until screen "say"
    pause 0.1
    $ shot("memory")
    advance until screen "y_document"
    assert eval ("两把刀的厨房" in y_found)
    click "收起记录"
    click "伍艾菲"
    click "出示刀架速写"
    click "平时跟老张学菜"
    advance until screen "y_document"
    click "收起记录"
    assert eval (len(y_found)==5)
    click "比对"
    click "一壶茶水"
    click "北坡的弯铁丝"
    click "核对两条记录"
    pause 0.1
    assert eval (y_wrong and not y_solved)
    click "一壶茶水"
    click "完整的刀架"
    pause 0.1
    $ shot("match")
    click "核对两条记录"
    pause until screen "y_document"
    assert eval (y_links[y_result][3]=="多出的一把刀")
    click "收起记录"
    click "完整的刀架"
    click "两把刀的厨房"
    click "核对两条记录"
    pause until screen "y_document"
    assert eval (y_links[y_result][3]=="两个刀架")
    click "收起记录"
    click "手记"
    click "整理调查结论"
    pause 0.1
    $ shot("end")
    click "继续调查"
    assert eval (len(y_solved)==2)
    click "整理调查结论"
    click "回到标题"
    pause until screen "main_menu"

testcase persistence:
    click "开始调查"
    advance until screen "y_hub"
    click "厨房"
    click "灶前的刀架"
    click "收起记录"
    click "返回调查"
    click "问话"
    click "伍艾菲"
    click "出示刀架速写"
    click "平时跟老张学菜"
    pause until screen "say"
    pause 0.1
    $ shot("costume")
    click "回看"
    pause until screen "vp_history"
    pause 0.1
    $ shot("history")
    click "返回"
    click "存读"
    pause until screen "vp_files"
    pause 0.1
    $ shot("slots")
    if eval (FileLoadable(1, page=1)):
        click "覆盖"
        click "确定"
    else:
        click "保存"
    pause until eval (FileLoadable(1, page=1))
    click "返回"
    advance until screen "y_document"
    assert eval ("给第几个人做饭" in y_found)
    click "回退"
    pause until screen "say"
    pause 0.15
    $ shot("rolled")
    assert eval ("给第几个人做饭" not in y_found)
    click pos (450, 1170)
    pause until screen "y_document"
    click "收起记录"
    assert eval (len(y_found)==2)
    click "存读"
    click "读取"
    click "确定"
    pause until screen "say"
    assert eval (y_found == ("knife",) and y_person==1 and y_cursor==0)
    advance until screen "y_document"
    click "收起记录"
    click "伍艾菲"
    assert eval (len(y_found)==2 and "outfit0" in y_face(y_person))
    click "重听口供"
    advance until screen "y_document"
    click "收起记录"
    assert eval (len(y_found)==2)

testcase alternate_order:
    click "开始调查"
    advance until screen "y_hub"
    click "厨房"
    click "灶前的刀架"
    click "收起记录"
    click "灶前的刀架"
    click "收起记录"
    click "砧板上的半块红薯"
    click "收起记录"
    click "扫帚旁的簸箕"
    click "收起记录"
    click "返回调查"
    assert eval (len(y_found)==3)
    click "问话"
    click "安梧"
    click "出示刀架速写"
    click "你看到的那间厨房"
    advance until screen "y_document"
    click "收起记录"
    click "比对"
    click "两把刀的厨房"
    click "完整的刀架"
    click "核对两条记录"
    pause until screen "y_document"
    assert eval (len(y_solved)==1)
    click "收起记录"
    click "现场"
    click "提示"
    assert eval ("北坡" in y_prompt())
    click "小山北坡"
    click "脚边的草丛"
    click "收起记录"
    click "树根旁的人"
    click "收起记录"
    click "返回调查"
    assert eval ("两个现场" in y_prompt())
    click "手记"
    click "两把刀的厨房"
    pause until screen "y_document"
    click "收起记录"
    click "比对"
    click "完整的刀架"
    click "北坡的弯铁丝"
    click "核对两条记录"
    pause until screen "y_document"
    assert eval (len(y_solved)==2)
    click "收起记录"
    click "手记"
    click "整理调查结论"
    click "回到标题"
    pause until screen "main_menu"
    click "读取进度"
    click "返回标题"
    pause until screen "main_menu"
