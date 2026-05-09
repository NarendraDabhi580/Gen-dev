// contextStore.ts
let parentContextStore: any = null;

const setParentContext = (context: any) => {
  parentContextStore = context;
};

const getParentContext = () => parentContextStore;

const handleDeleteSubsidyButton = async (
  params,
  SetIsDeleteRemark,
  formMode
) => {
  const {
    context,
    node,
    api,
    colDef: { keepOneRowOnDelete = true },
  } = params;

  const rowData: any[] = [];
  api.forEachNode((node) => rowData.push(node.data));

  if (rowData.length === 1 && keepOneRowOnDelete) {
    await context.MessageBox({
      messageTitle: "Delete Row",
      message: "canNotRemoveLastRow",
      icon: "ERROR",
      buttonNames: ["Ok"],
    });
  } else {
    let res = await context.MessageBox({
      messageTitle: "Confirmation",
      message: "confirmationLastRow",
      buttonNames: ["Yes", "No"],
      defFocusBtnName: "Yes",
      icon: "CONFIRM",
    });
    if (res === "Yes") {
      if (formMode === "edit" && node?.data?.ROW_EXIST === "Y") {
        setParentContext(params);
        SetIsDeleteRemark(true);
      } else {
        await api.applyTransaction({ remove: [node?.data] });
        await context.updatePinnedBottomRow();
        SetIsDeleteRemark(false);
      }
    }
  }
};

const deleteSubsidyEntry = async (
  val,
  row,
  SetIsDeleteRemark,
  collectDeleteMsg
) => {
  const params = getParentContext();
  const { context, node, api } = params;
  await node?.setData({ ...node?.data, USER_DEF_REMARKS: val });
  collectDeleteMsg(node?.data?.SR_CD, val);
  await api?.applyTransaction({ remove: [node?.data] });
  await context?.updatePinnedBottomRow();
  setParentContext(null);
  SetIsDeleteRemark(false);
};

const RejectConfirmation = async (SetIsDeleteRemark, MessageBox) => {
  const btnName = await MessageBox({
    message: "ConfirmReject",
    messageTitle: "Confirmation",
    buttonNames: ["Yes", "No"],
    icon: "CONFIRM",
    // loadingBtnName: ["Yes"],
  });

  // Api call on confirmation
  if (btnName === "Yes") {
    // setGridLoading(false);
    SetIsDeleteRemark(true);
  }
};
export {
  handleDeleteSubsidyButton,
  deleteSubsidyEntry,
  RejectConfirmation,
  getParentContext,
  setParentContext,
};
