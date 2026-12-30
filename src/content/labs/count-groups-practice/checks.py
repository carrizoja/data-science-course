OTHER = """message,topic
1,payment
2,account
3,payment
"""


def _other(result):
    return result.rerun_with_files({"messages.csv": OTHER})


def _counts_are(run, expected):
    counts = run.variables["counts"]
    return len(counts) == len(expected) and all(counts[topic] == number for topic, number in expected.items())


def counts_each_topic(result):
    return _counts_are(result, {"delivery": 4, "payment": 3, "returns": 2})


def reads_the_payments(result):
    return result.variables["payments"] == 3


def works_with_another_file(result):
    other = _other(result)
    return (
        other.error is None
        and _counts_are(other, {"payment": 2, "account": 1})
        and other.variables["payments"] == 2
    )


def prints_both_results(result):
    return all(
        run.output.strip() == f"{run.variables['counts']}\n{payments}"
        for run, payments in ((result, 3), (_other(result), 2))
    )
