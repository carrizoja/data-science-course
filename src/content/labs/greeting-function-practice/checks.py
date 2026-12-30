from contextlib import redirect_stdout
from io import StringIO


def _printed(function, *arguments):
    """What the function prints. Text printed during a check is not in result.output."""
    output = StringIO()
    with redirect_stdout(output):
        function(*arguments)
    return output.getvalue().strip().splitlines()


def greets_any_name(result):
    greet = result.variables["greet"]
    return _printed(greet, "Sol") == ["Hello, Sol"] and _printed(greet, "Kim") == ["Hello, Kim"]


def greets_ana_and_luis(result):
    return callable(result.variables["greet"]) and result.output.strip().splitlines() == ["Hello, Ana", "Hello, Luis"]
