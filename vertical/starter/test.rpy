testsuite global:
    before testcase:
        $ _test.timeout = 3.0
        $ _test.transition_timeout = 0.05
        if not screen "main_menu":
            run MainMenu(confirm=False)
    teardown:
        exit

testcase plain_novel:
    click "开始阅读"
    advance until screen "choice"
    click "上船"
    pause until screen "say"
    assert eval (crossed)
    advance until screen "main_menu"
