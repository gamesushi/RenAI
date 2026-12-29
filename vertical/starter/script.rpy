define config.name = "渡口"
define config.save_directory = "Portrait-Starter-01"
define vp_series = "短篇集"
define vp_start = "开始阅读"
define vp_cover = None
define vp_chapter = "第一章   /   归船"
define vp_subtitle = "渡船靠岸的时候，天还没有亮。"
define guide = Character("船夫")
default crossed = False

label start:
    scene expression Solid(vp_dark)
    $ save_name = vp_chapter
    $ vp_locale = "河岸"
    guide "你是到对岸去，还是在这里等下一班？"
    menu:
        "上船":
            $ crossed = True
        "再等一会儿":
            $ crossed = False
    if crossed:
        "船夫撑开竹篙，渡船离了岸。"
    else:
        "你在石阶上坐下，目送渡船驶入晨雾。"
    return
