sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast"
], function (Controller, Fragment, MessageToast) {
    "use strict";

    return Controller.extend("my.cap.app.ui.studentsui.controller.Master", {

        async onCreateStudent() {
            const oView = this.getView();

            if (!this._oDialog) {
                this._oDialog = await Fragment.load({
                    id: oView.getId(),   // ✅ CRITICAL
                    name: "my.cap.app.ui.studentsui.view.fragments.StudentCreate",
                    controller: this
                });
                oView.addDependent(this._oDialog);
            }

            // ✅ SAFE fragment access
            Fragment.byId(oView.getId(), "addrTable").removeAllItems();

            this._oDialog.open();
        },

        onAddAddressRow() {
            const oView = this.getView();
            const oTable = Fragment.byId(oView.getId(), "addrTable");

            oTable.addItem(new sap.m.ColumnListItem({
                cells: [
                    new sap.m.Input(),
                    new sap.m.Input(),
                    new sap.m.Input()
                ]
            }));
        },

        onSaveStudent() {
            const oView = this.getView();
            const oModel = oView.getModel();

            const payload = {
                student_id: parseInt(Fragment.byId(oView.getId(), "stuId").getValue(), 10),
                name: Fragment.byId(oView.getId(), "stuName").getValue(),
                stream: Fragment.byId(oView.getId(), "stuStream").getValue(),
                phone: Fragment.byId(oView.getId(), "stuPhone").getValue(),
                house: Fragment.byId(oView.getId(), "stuHouse").getValue(),
                addresses: []
            };

            Fragment.byId(oView.getId(), "addrTable")
                .getItems()
                .forEach(row => {
                    const c = row.getCells();
                    payload.addresses.push({
                        city: c[0].getValue(),
                        state: c[1].getValue(),
                        pin: c[2].getValue()
                    });
                });

            oModel.create("/Students", payload, {
                success: () => {
                    MessageToast.show("Student created");
                    this.onCloseStudentDialog();
                },
                error: () => MessageToast.show("Create failed")
            });
        },
        onSelectStudent: function (oEvent) {
            const oItem = oEvent.getParameter("listItem");
            const oCtx = oItem.getBindingContext();
            const student_id = oCtx.getProperty("student_id");

            this.getOwnerComponent()
                .getRouter()
                .navTo("Detail", {
                    student_id: student_id
                });
        },
        
        onCloseStudentDialog() {
            this._oDialog.destroy();
            this._oDialog = null;
        }
    });
});