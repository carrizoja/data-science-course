from contextlib import redirect_stdout
from io import StringIO


def _printed(function, *arguments):
    """What the function prints. Text printed during a check is not in result.output."""
    output = StringIO()
    with redirect_stdout(output):
        function(*arguments)
    return output.getvalue().strip().splitlines()


MENU = ["Coffee: 3", "Tea: 2"]


def shows_the_menu(result):
    return _printed(result.variables["show_menu"]) == MENU


def calls_it_twice(result):
    return callable(result.variables["show_menu"]) and result.output.strip().splitlines() == MENU * 2
