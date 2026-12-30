from contextlib import redirect_stdout
from io import StringIO


def _printed(function, *arguments):
    """What the function prints. Text printed during a check is not in result.output."""
    output = StringIO()
    with redirect_stdout(output):
        function(*arguments)
    return output.getvalue().strip().splitlines()


def free_from_twenty(result):
    show = result.variables["show_delivery"]
    return _printed(show, 4, 5) == ["Free delivery"] and _printed(show, 30, 1) == ["Free delivery"]


def costs_below_twenty(result):
    show = result.variables["show_delivery"]
    return _printed(show, 1, 19) == ["Delivery costs 5"] and _printed(show, 2, 3) == ["Delivery costs 5"]


def calls_the_function(result):
    return callable(result.variables["show_delivery"]) and result.output.strip().splitlines() == ["Delivery costs 5"]
