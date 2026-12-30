"""Aggregate the released numeric features only. Python 3, no dependencies.

Each triple holds the longest contiguous overlap with the source, the maximum
number of ASCII word runs in a question-shaped fragment, and output length
after whitespace removal. Both shape flags use a threshold of four.
"""
import json
from pathlib import Path
from statistics import median

def main():
    data = json.loads(Path(__file__).with_name("features.json").read_text(encoding="utf-8"))
    design = {
        "initial": (12, ("plain", "v12", "short", "refined")),
        "additional": (4, ("short", "refined")),
    }
    if set(data) != set(design):
        raise ValueError("Unexpected set of batches")
    total = 0
    print("batch,arm,n,overlap_at_least_4,question_at_least_4,median_chars")
    for batch, (n, arms) in design.items():
        if set(data[batch]) != set(arms):
            raise ValueError("Unexpected prompt arms in " + batch)
        for name in arms:
            rows = data[batch][name]
            if len(rows) != n or any(
                len(row) != 3 or any(type(x) is not int or x < 0 for x in row) or row[2] == 0
                for row in rows
            ):
                raise ValueError("Invalid measurements in " + batch + "/" + name)
            overlap = sum(row[0] >= 4 for row in rows)
            question = sum(row[1] >= 4 for row in rows)
            chars = median(row[2] for row in rows)
            print(batch, name, n, overlap, question, chars, sep=",")
            total += n
    print("Total outputs:", total)

if __name__ == "__main__":
    main()
