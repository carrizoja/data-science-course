def prints_the_income(result):
    return result.output.strip() == "coffee: 60"


def works_with_another_line(result):
    other = result.rerun(line="green tea,12,5")
    return other.error is None and other.output.strip() == "green tea: 60" and (
        result.rerun(line="cake,4,2").output.strip() == "cake: 8"
    )
