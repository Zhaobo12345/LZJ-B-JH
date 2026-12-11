# -*- coding: utf-8 -*-
import openpyxl
p = r"d:\TraeProject\LZJPro\LZJ-B-JH\miniapp-mix\_tmp_out.xlsx"
wb = openpyxl.load_workbook(p)
ws = wb["04 图片视频上传方案"]
for r in [25, 26, 27, 46, 47]:
    print(r, [ws.cell(row=r, column=c).value for c in range(1, 10)], "h=", ws.row_dimensions[r].height)
print("merged sample:", [str(m) for m in list(ws.merged_cells.ranges)[:12]])
ws1 = wb["01 填写说明"]
print("\n01 rows:")
for r in range(1, ws1.max_row + 1):
    v = ws1.cell(row=r, column=1).value
    if v:
        print(r, ws1.row_dimensions[r].height, str(v)[:60].replace("\n", " / "))
