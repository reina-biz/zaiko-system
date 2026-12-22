import {
  useState
} from "react";


import {
  saveHistory,
  updateHistory,
  deleteHistory,
} from "../services/historyService";

export default function InputPage({
  rows,
  setRows,
  historyRows,
  setHistoryRows,
  companyName,
  setCompanyName,
  companyList,
  setCompanyList,
  siteName,
  setSiteName,
  orderDate,
  setOrderDate,
  editingEntry,
  setEditingEntry,
  loadHistory,
}) {





  const EMPTY_ROW = {
    companyName: "",
    orderDate: "",
    materialName: "",
    size: "",
    price: "",
    quantity: "",
    used: "",
    note: "",
    isReturn: false,
  };


  const parseNumber = (value) => {
    const number = Number(String(value ?? "").replace(/,/g, ""));
    return Number.isFinite(number) ? number : 0;
  };

  const formatNumber = (value) => {
    if (value === "" || value === null || value === undefined) {
      return "";
    }
    return parseNumber(value).toLocaleString("en-US");
  };

  const totalAmount = rows.reduce((total, row) => {
    if (!row.materialName?.trim()) return total;

    return total + parseNumber(row.price) * parseNumber(row.quantity);
  }, 0);


  const updateRow = (
    index,
    field,
    value
  ) => {

    const updatedRows = [...rows];

    while (updatedRows.length < 30) {
      updatedRows.push({
        ...EMPTY_ROW,
      });
    }

    updatedRows[index] = {
      ...updatedRows[index],
      companyName,
      siteName,
      orderDate,
      [field]: value,
      ...(siteName === "会社在庫" ? { used: 0 } : {}),
    };

    // 最後の行に入力したら30行追加
    if (
      index >= updatedRows.length - 1 &&
      (value !== "" && value !== null)
    ) {
      for (let i = 0; i < 30; i++) {
        updatedRows.push({
          ...EMPTY_ROW,
        });
      }
    }

    if (
      field === "materialName"
      ||
      field === "size"
    ) {

      const material =

        field === "materialName"

          ? value

          : updatedRows[index].materialName;

      const size =

        field === "size"

          ? value

          : updatedRows[index].size;

      const lastRow =

        historyRows

          .slice()

          .reverse()

          .find(

            h =>

              h.companyName === companyName

              &&

              h.materialName === material

              &&

              h.size === size

          );



    }

    setRows(updatedRows);

  };


  const duplicateRow = (index) => {
    const updatedRows = [...rows];

    // 一番下の空白行を探す
    const emptyIndex = updatedRows.findIndex(
      (row) =>
        !row.materialName &&
        !row.size &&
        !row.price &&
        !row.quantity &&
        !row.used &&
        !row.note
    );

    // 空白行がなければ何もしない
    if (emptyIndex === -1) {
      alert("空白行がありません。");
      return;
    }

    // コピー元の内容を一番下の空白行に入れる
    updatedRows[emptyIndex] = {
      ...updatedRows[index],
      quantity: "",
      used: siteName === "会社在庫" ? 0 : "",
    };

    setRows(updatedRows);
  };



  const materialSuggestions = [
    ...new Set(
      historyRows
        .filter(
          (row) =>
            row.companyName === companyName &&
            row.materialName &&
            ![
              "値引き",
              "送料",
              "運搬費",
              "諸経費",
              "処分費",
            ].includes(row.materialName)
        )
        .map((row) => row.materialName)
    ),
  ];

  const inputRows = [...rows];

  while (inputRows.length < 30) {
    inputRows.push({
      ...EMPTY_ROW,
    });
  }

  return (

    <div className="w-full bg-white rounded-3xl shadow-sm p-6">





      <div className="flex items-end gap-4 mb-6">

        <div>
          <label className="block text-sm font-medium mb-2">
            日付
          </label>

          <input
            type="date"
            value={orderDate}
            onChange={(e) =>
              setOrderDate(
                e.target.value
              )
            }
            className="w-[250px] border rounded-2xl px-4 py-3 bg-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            会社名
          </label>

          <select
            value={companyName}
            onChange={(e) =>
              setCompanyName(
                e.target.value
              )
            }
            className="w-[280px] border rounded-2xl px-4 py-3 bg-white"
          >

            <option value="">
              会社選択
            </option>

            {companyList.map((company) => (
              <option
                key={company.id}
                value={company.companyName}
              >
                {company.companyName}
              </option>
            ))}

          </select>
        </div>

        <div>

          <label className="block text-sm font-medium mb-2">
            現場名
          </label>

          <input
            list="site-list"
            type="text"
            value={siteName}
            onChange={(e) => {
              const value = e.target.value;
              setSiteName(value);

              if (value === "会社在庫") {
                setRows((prev) =>
                  prev.map((row) =>
                    row.materialName?.trim()
                      ? { ...row, used: 0 }
                      : row
                  )
                );
              }
            }}
            className="w-[350px] border rounded-2xl px-4 py-3 bg-white"
          />

          <datalist id="site-list">

            <option value="会社在庫" />

          </datalist>

        </div>

        <button
          onClick={() => {
            setRows([
              ...rows,
              {
                ...EMPTY_ROW,
                companyName,
                orderDate,
                used: siteName === "会社在庫" ? 0 : "",
              },
            ]);
          }}
          className="bg-slate-100 hover:bg-slate-200 px-4 py-3 min-w-[95px] whitespace-nowrap rounded-2xl font-semibold transition"
        >
          + 行追加
        </button>

        <button
          onClick={() => {

            const updatedRows = [...rows];

            let lastFilledIndex = -1;

            for (let i = 0; i < updatedRows.length; i++) {
              if (
                updatedRows[i].materialName ||
                updatedRows[i].size ||
                updatedRows[i].price ||
                updatedRows[i].quantity ||
                updatedRows[i].used ||
                updatedRows[i].note
              ) {
                lastFilledIndex = i;
              }
            }

            updatedRows.splice(lastFilledIndex + 1, 0, {
              ...EMPTY_ROW,
              companyName,
              siteName,
              orderDate,
              isReturn: true,
            });

            setRows(updatedRows);

            setRows(updatedRows);

          }}
          className="bg-orange-100 hover:bg-orange-200 px-4 py-3 min-w-[95px] whitespace-nowrap rounded-2xl font-semibold transition"
        >
          + 返品
        </button>

        <button
          onClick={async () => {
            const originalRows = editingEntry?.originalRows ?? [];
            const filledRows = rows.filter((row) => row.materialName?.trim());

            const entryId =
              originalRows[0]?.entryId || crypto.randomUUID();

            const savedRows = filledRows.map((row) => ({
              ...row,
              companyName,
              siteName,
              orderDate,
              entryId,
              isReturn: row.isReturn ?? false,
              price:
                row.price === "" ? null : Number(String(row.price).replace(/,/g, "")),
              quantity:
                row.quantity === ""
                  ? null
                  : row.isReturn
                    ? -Math.abs(parseNumber(row.quantity))
                    : parseNumber(row.quantity),
              used:
                siteName === "会社在庫"
                  ? 0
                  : row.used === ""
                    ? null
                    : row.isReturn
                      ? -Math.abs(parseNumber(row.used))
                      : parseNumber(row.used),
            }));

            try {
              if (editingEntry) {
                const currentIds = savedRows
                  .filter((row) => row.id)
                  .map((row) => row.id);

                const deletedIds = originalRows
                  .filter((row) => !currentIds.includes(row.id))
                  .map((row) => row.id);

                for (const row of savedRows.filter((row) => row.id)) {
                  await updateHistory(row);
                }

                if (deletedIds.length > 0) {
                  await deleteHistory(deletedIds);
                }

                const newRows = savedRows.filter((row) => !row.id);

                if (newRows.length > 0) {
                  const insertedRows = await saveHistory(newRows);
                  if (!insertedRows || insertedRows.length !== newRows.length) {
                    throw new Error("追加行の保存に失敗しました");
                  }
                }

                setEditingEntry(null);
                await loadHistory();
              } else {
                const insertedRows = await saveHistory(savedRows);

                if (!insertedRows || insertedRows.length !== savedRows.length) {
                  alert("保存に失敗しました。入力内容は残っています。");
                  return;
                }

                setHistoryRows((prev) => [...prev, ...insertedRows]);
              }

              setRows(
                Array.from({ length: 30 }, () => ({ ...EMPTY_ROW }))
              );
              setCompanyName("");
              setSiteName("");
              setOrderDate("");
            } catch (error) {
              console.error(error);
              alert("保存に失敗しました。入力内容は残っています。");
              return;
            }



          }}
          className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-3 min-w-[95px] whitespace-nowrap rounded-2xl font-semibold transition"
        >
          {editingEntry ? "変更を保存" : "入力完了"}
        </button>

        <div className="ml-auto flex items-center justify-center rounded-2xl bg-slate-100 px-6 py-3 min-w-[300px]">
          <span className="text-2xl font-bold text-sky-700 whitespace-nowrap">
            合計金額：{totalAmount.toLocaleString("ja-JP")}円
          </span>
        </div>

      </div>

      <div className="w-[calc(100%+3rem)] -mx-6 rounded-2xl border bg-white overflow-hidden">

        <div className="grid grid-cols-[70px_4fr_3fr_1fr_1fr_0.8fr_0.8fr_2fr] bg-slate-100 text-sm font-semibold">

          <div className="p-2 flex items-center justify-center gap-1 text-[10px] whitespace-nowrap">
            <span>No.</span>
            <span>📋</span>
            <span>❌</span>
          </div>

          <div className="p-4">材料名</div>

          <div className="p-4">型番・サイズ</div>

          <div className="p-4">前回単価</div>

          <div className="p-4">単価</div>

          <div className="p-4">注文数</div>

          <div className="p-4">使用数</div>

          <div className="p-4">備考</div>

        </div>

        <div className="min-h-[1500px]">

          {inputRows.map((row, index) => {


            const sizeSuggestions = [

              ...new Set(

                historyRows

                  .filter(
                    (historyRow) =>

                      historyRow.companyName ===
                      companyName

                      &&

                      historyRow.materialName ===
                      row.materialName

                      &&

                      historyRow.size
                  )

                  .map(
                    (historyRow) =>
                      historyRow.size
                  )

              )

            ];

            const materialNameSuggestions = [
              ...new Set(
                historyRows
                  .filter(
                    (historyRow) =>
                      historyRow.companyName === companyName &&
                      historyRow.size === row.size &&
                      historyRow.materialName &&
                      ![
                        "値引き",
                        "送料",
                        "運搬費",
                        "諸経費",
                        "処分費",
                      ].includes(historyRow.materialName)
                  )
                  .map((historyRow) => historyRow.materialName)
              )
            ];

            const lastPriceRow =
              historyRows
                .filter(
                  (h) =>
                    h.companyName === companyName &&
                    h.materialName === row.materialName &&
                    h.size === row.size &&
                    ![
                      "値引き",
                      "送料",
                      "運搬費",
                      "諸経費",
                      "処分費",
                    ].includes(h.materialName)
                )
                .sort(
                  (a, b) =>
                    new Date(b.orderDate) - new Date(a.orderDate)
                )[0];


            const priceMismatch = rows.some((otherRow, otherIndex) => {
              if (index === otherIndex) return false;

              if (
                !row.materialName?.trim() ||
                !row.size?.trim() ||
                row.price === "" ||
                row.price === null ||
                row.price === undefined
              ) {
                return false;
              }

              if (
                otherRow.materialName !== row.materialName ||
                otherRow.size !== row.size ||
                otherRow.price === "" ||
                otherRow.price === null ||
                otherRow.price === undefined
              ) {
                return false;
              }

              return parseNumber(row.price) !== parseNumber(otherRow.price);
            });


            return (

              <div
                key={index}
                className={`grid grid-cols-[70px_4fr_3fr_1fr_1fr_0.8fr_0.8fr_2fr] border-t ${row.isReturn ? "bg-red-100" : ""
                  }`}
              >
                <div className="p-1 flex items-center justify-center gap-1 text-xs">
                  <span className="text-black w-5 text-center">
                    {index + 1}
                  </span>

                  <button
                    onClick={() => duplicateRow(index)}
                    className="text-xs hover:scale-110"
                    title="この行を複製"
                  >
                    📋
                  </button>

                  <button
                    onClick={() => {
                      const updatedRows = [...rows];

                      updatedRows.splice(index, 1);

                      updatedRows.push({
                        ...EMPTY_ROW,
                      });

                      setRows(updatedRows);
                    }}
                    className="text-red-600 text-xs hover:scale-110"
                    title="この行を削除"
                  >
                    ❌
                  </button>

                </div>


                <div className="p-1">

                  <input
                    list={`material-list-${index}`}
                    type="text"
                    value={row.materialName || ""}
                    onChange={(e) =>
                      updateRow(
                        index,
                        "materialName",
                        e.target.value
                      )
                    }
                    className="w-full border rounded-xl px-2 py-2"

                  />

                  {row.isReturn && (
                    <div className="text-red-600 text-xs font-bold mt-1">
                      【返品】
                    </div>
                  )}

                  {(row.materialName?.length >= 2 || row.size?.trim()) && (
                    <datalist id={`material-list-${index}`}>
                      {materialSuggestions
                        .filter((name) => {
                          const matchesName = name.includes(row.materialName || "");

                          const matchesSize =
                            !row.size?.trim() ||
                            materialNameSuggestions.includes(name);

                          return matchesName && matchesSize;
                        })
                        .map((name) => (
                          <option key={name} value={name} />
                        ))}
                    </datalist>
                  )}

                </div>

                <div className="p-1">

                  <input
                    list={`size-list-${index}`}
                    type="text"
                    value={row.size || ""}
                    onChange={(e) =>
                      updateRow(
                        index,
                        "size",
                        e.target.value
                      )
                    }
                    className="w-full border rounded-xl px-2 py-2"
                  />

                  {row.materialName && (

                    <datalist
                      id={`size-list-${index}`}
                    >

                      {sizeSuggestions
                        .filter(
                          (size) =>
                            size.includes(
                              row.size || ""
                            )
                        )
                        .map((size) => (

                          <option
                            key={size}
                            value={size}
                          />

                        ))}

                    </datalist>

                  )}


                </div>

                <div className="p-1">

                  <div className="w-full border rounded-xl px-2 py-2 bg-slate-50">

                    {lastPriceRow
                      ? `${Number(lastPriceRow.price).toLocaleString()}円`
                      : "-"}

                  </div>

                  {lastPriceRow && (
                    <div className="text-[10px] text-red-600 mt-0 leading-none text-center">
                      {lastPriceRow.orderDate.replaceAll("-", "/")}
                    </div>
                  )}

                </div>




                <div className="p-1">
                  <input
                    type="text"
                    value={formatNumber(row.price)}
                    onChange={(e) =>
                      updateRow(
                        index,
                        "price",
                        e.target.value.replace(/,/g, "")
                      )
                    }
                    className="w-full border rounded-xl px-2 py-2"
                  />

                  {priceMismatch && (
                    <div className="text-red-600 text-xs font-bold mt-1">
                      ⚠ 同じ材料・型番の単価が違います
                    </div>
                  )}
                </div>

                <div className="p-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatNumber(row.quantity)}
                    onChange={(e) =>
                      updateRow(
                        index,
                        "quantity",
                        e.target.value.replace(/,/g, "")
                      )
                    }
                    className="w-full border rounded-xl px-2 py-2"

                  />
                </div>

                <div className="p-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={siteName === "会社在庫" ? "0" : formatNumber(row.used)}
                    disabled={siteName === "会社在庫"}
                    onChange={(e) =>
                      updateRow(
                        index,
                        "used",
                        e.target.value.replace(/,/g, "")
                      )
                    }
                    className="w-full border rounded-xl px-2 py-2"
                  />
                </div>

                <div className="p-1">
                  <input
                    type="text"
                    value={row.note}
                    onChange={(e) =>
                      updateRow(
                        index,
                        "note",
                        e.target.value
                      )
                    }
                    className="w-full border rounded-xl px-2 py-2"
                  />
                </div>

              </div>

            );

          })}

        </div>

      </div>

    </div>

  );

}