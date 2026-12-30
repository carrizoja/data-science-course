def removes_the_spaces(result):
    clean = result.variables["clean"]
    return clean(" green tea ") == "green tea" and clean("milk  ") == "milk"


def uses_small_letters(result):
    clean = result.variables["clean"]
    return clean("TEA") == "tea" and clean("Apple Pie") == "apple pie"


def prints_the_clean_product(result):
    other = result.rerun(product=" Hot MILK  ")
    # Only the line break is removed, so that spaces left around the text are noticed.
    return (
        result.output.rstrip("\n") == "iced coffee"
        and other.error is None
        and other.output.rstrip("\n") == "hot milk"
    )
