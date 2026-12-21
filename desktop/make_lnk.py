# -*- coding: utf-8 -*-
"""用 IShellLinkW 在桌面创建 夜暄.lnk 快捷方式（纯 ctypes，不依赖 pywin32）。"""
import ctypes, os, uuid
from ctypes import wintypes

ole32 = ctypes.oledll.ole32


class GUID(ctypes.Structure):
    _fields_ = [("Data1", wintypes.DWORD), ("Data2", wintypes.WORD), ("Data3", wintypes.WORD), ("Data4", ctypes.c_ubyte * 8)]

    def __init__(self, s):
        super().__init__()
        u = uuid.UUID(s)
        self.Data1, self.Data2, self.Data3 = u.fields[0], u.fields[1], u.fields[2]
        self.Data4[:] = list(u.bytes[8:])


def fn(obj, idx, restype, *argtypes):
    vt = ctypes.cast(obj, ctypes.POINTER(ctypes.POINTER(ctypes.c_void_p))).contents
    proto = ctypes.WINFUNCTYPE(restype, ctypes.c_void_p, *argtypes)
    return proto(vt[idx])


def create_lnk(lnk_path, target, workdir, icon_path, desc):
    ole32.CoInitialize(None)
    CLSID = GUID("00021401-0000-0000-C000-000000000046")   # ShellLink
    IID_SL = GUID("000214F9-0000-0000-C000-000000000046")  # IShellLinkW
    IID_PF = GUID("0000010b-0000-0000-C000-000000000046")  # IPersistFile
    psl = ctypes.c_void_p()
    hr = ole32.CoCreateInstance(ctypes.byref(CLSID), None, 1, ctypes.byref(IID_SL), ctypes.byref(psl))
    assert hr == 0, hex(hr & 0xffffffff)
    fn(psl, 7, ctypes.c_long, ctypes.c_wchar_p)(psl, desc)             # SetDescription
    fn(psl, 9, ctypes.c_long, ctypes.c_wchar_p)(psl, workdir)          # SetWorkingDirectory
    fn(psl, 17, ctypes.c_long, ctypes.c_wchar_p, ctypes.c_int)(psl, icon_path, 0)  # SetIconLocation
    fn(psl, 20, ctypes.c_long, ctypes.c_wchar_p)(psl, target)          # SetPath
    ppf = ctypes.c_void_p()
    hr = fn(psl, 0, ctypes.c_long, ctypes.c_void_p, ctypes.c_void_p)(psl, ctypes.byref(IID_PF), ctypes.byref(ppf))
    assert hr == 0, hex(hr & 0xffffffff)
    hr = fn(ppf, 6, ctypes.c_long, ctypes.c_wchar_p, ctypes.c_int)(ppf, lnk_path, 1)  # IPersistFile::Save
    assert hr == 0, hex(hr & 0xffffffff)
    fn(ppf, 2, ctypes.c_ulong)(ppf)
    fn(psl, 2, ctypes.c_ulong)(psl)
    print("lnk ok:", lnk_path, os.path.getsize(lnk_path))


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.join(here, "out", "夜暄-win32-x64")
    exe = os.path.join(out_dir, "夜暄.exe")
    ico = os.path.join(out_dir, "yexuan.ico")
    desktop = os.path.join(os.path.expanduser("~"), "Desktop")
    create_lnk(
        os.path.join(desktop, "夜暄.lnk"),
        exe,
        out_dir,
        ico,
        "夜暄 · 传统术数排盘",
    )
