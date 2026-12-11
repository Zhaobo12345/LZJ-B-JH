# -*- coding: utf-8 -*-
import openpyxl
p = r"d:\TraeProject\LZJPro\LZJ-B-JH\miniapp-mix\施工流程模板-线下填写示例.xlsx"
wb = openpyxl.load_workbook(p)
ws = wb["02 示例-全屋整装标准流程"]
for coord in ["A1","A2","A3"]:
    b = ws[coord].border
    print(coord, [(s, getattr(b, s).color.rgb if getattr(b, s).color else None, getattr(b, s).style) for s in ["left","right","top","bottom"]])
ws1 = wb["01 填写说明"]
for coord in ["A5","A12","A20","A21"]:
    b = ws1[coord].border
    print(coord, [(s, getattr(b, s).color.rgb if getattr(b, s).color else None, getattr(b, s).style) for s in ["left","right","top","bottom"]])
