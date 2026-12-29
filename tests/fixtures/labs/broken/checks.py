def says_pass(result):
    return result.output == "Pass\n"


def says_fail(result):
    return result.rerun(score=10).output == "Fail\n"
