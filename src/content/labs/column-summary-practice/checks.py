OTHER = "title,pages,loans\nOne,100,3\nTwo,201,5\n"


def _prints(run, loans, pages):
    lines = run.output.split()
    return len(lines) == 2 and lines[0] == str(loans) and abs(float(lines[1]) - pages) < 0.001


def calculates_the_loans(result):
    return result.variables["total_loans"] == 60


def calculates_the_pages(result):
    return abs(result.variables["average_pages"] - 250) < 0.001


def works_with_another_file(result):
    other = result.rerun_with_files({"books.csv": OTHER})
    return (
        other.error is None
        and other.variables["total_loans"] == 8
        and abs(other.variables["average_pages"] - 150.5) < 0.001
    )


def prints_both_results(result):
    other = result.rerun_with_files({"books.csv": OTHER})
    return other.error is None and _prints(result, 60, 250) and _prints(other, 8, 150.5)
