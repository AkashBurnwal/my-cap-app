sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel"
], function (Controller, Fragment, MessageToast, MessageBox, JSONModel) {
    "use strict";

    return Controller.extend("my.cap.app.studentssmart.studentssmart.controller.Master", {

        onInit: function () {
            this.oDialog = null;

            // Fragment model to switch between Create / Edit mode
            this.oFragModel = new JSONModel({
                isCreate: true,
                title: "Create Student"
            });
        },

        // ✅ SmartTable initialization → enable row selection
        onSmartTableInit: function (oEvent) {
            const oSmartTable = oEvent.getSource();
            const oInnerTable = oSmartTable.getTable();

            // ✅ Enable selection
            if (oInnerTable && oInnerTable.setMode) {
                oInnerTable.setMode("SingleSelectLeft");
            }
            if (oInnerTable && oInnerTable.setIncludeItemInSelection) {
                oInnerTable.setIncludeItemInSelection(true);
            }

            // ✅ MOST IMPORTANT PART: Force expand of addresses
            const oBindingInfo = oInnerTable.getBindingInfo("items");

            if (!oBindingInfo.parameters) {
                oBindingInfo.parameters = {};
            }

            // Add expand
            oBindingInfo.parameters.expand = "addresses";

            // Apply binding changes
            oInnerTable.bindItems(oBindingInfo);
        },

        /* ========================================================= */
        /* ======== LOAD DIALOG ONLY ONCE ========================== */
        /* ========================================================= */

        _loadDialog: function () {
            if (!this.oDialog) {
                this.oDialog = Fragment.load({
                    id: this.getView().getId(),
                    name: "my.cap.app.studentssmart.studentssmart.view.fragments.StudentCreate",
                    controller: this
                }).then(dialog => {
                    this.getView().addDependent(dialog);
                    dialog.setModel(this.oFragModel, "fragModel");
                    return dialog;
                });
            }
            return this.oDialog;
        },

        /* ========================================================= */
        /* =================== CREATE =============================== */
        /* ========================================================= */

        onOpenCreateDialog: function () {
            this.oFragModel.setData({
                isCreate: true,
                title: "Create Student"
            });

            this._loadDialog().then(dialog => {
                // Clear all fields
                this.byId("idInput").setValue("");
                this.byId("nameInput").setValue("");
                this.byId("streamInput").setValue("");
                this.byId("phoneInput").setValue("");
                this.byId("houseInput").setValue("");
                this.byId("AddressCreateTable").removeAllItems();

                dialog.open();
            });
        },

        /* Add address row */
        onAddAddressRow: function () {
            const oTable = this.byId("AddressCreateTable");

            oTable.addItem(
                new sap.m.ColumnListItem({
                    cells: [
                        new sap.m.Input({ placeholder: "City" }),
                        new sap.m.Input({ placeholder: "State" }),
                        new sap.m.Input({ placeholder: "PIN" })
                    ]
                })
            );
        },

        /* Actual deep create */
        onSaveCreate: function () {
            const payload = this._collectPayload();
            const oModel = this.getView().getModel();

            oModel.create("/Students", payload, {
                success: () => {
                    MessageToast.show("Student created successfully!");
                    this.oDialog.then(d => d.close());

                    // ✅ Force full reload including expanded addresses
                    this.byId("StudentsTable").rebindTable(true);
                },
                error: err => {
                    MessageBox.error("Create failed");
                    console.error(err);
                }
            });
        },

        /* ========================================================= */
        /* ==================== EDIT =============================== */
        /* ========================================================= */

        onOpenEditDialog: function () {
            const oInnerTable = this.byId("StudentsTable").getTable();
            const selected = oInnerTable.getSelectedItem();

            if (!selected) {
                MessageToast.show("Select a student first");
                return;
            }

            const data = selected.getBindingContext().getObject();

            this.oFragModel.setData({
                isCreate: false,
                title: "Edit Student"
            });

            this._loadDialog().then(dialog => {
                this.byId("idInput").setValue(data.student_id);
                this.byId("nameInput").setValue(data.name);
                this.byId("streamInput").setValue(data.stream);
                this.byId("phoneInput").setValue(data.phone);
                this.byId("houseInput").setValue(data.house);

                // Load existing addresses
                const oAddrTable = this.byId("AddressCreateTable");
                oAddrTable.removeAllItems();

                (data.addresses || []).forEach(addr => {
                    oAddrTable.addItem(new sap.m.ColumnListItem({
                        cells: [
                            new sap.m.Input({ value: addr.city }),
                            new sap.m.Input({ value: addr.state }),
                            new sap.m.Input({ value: addr.pin })
                        ]
                    }));
                });

                dialog.open();
            });
        },

        /* Actual deep update */
        onSaveEdit: function () {
            const payload = this._collectPayload();
            const oModel = this.getView().getModel();
            const sPath = `/Students(${payload.student_id})`;

            oModel.update(sPath, payload, {
                success: () => {
                    MessageToast.show("Student updated successfully!");
                    this.oDialog.then(d => d.close());
                    this.byId("StudentsTable").rebindTable(true);
                },
                error: err => {
                    MessageBox.error("Update failed");
                    console.error(err);
                }
            });
        },

        /* ========================================================= */
        /* =================== DELETE ============================== */
        /* ========================================================= */

        onDeleteStudent: function () {
            const oInnerTable = this.byId("StudentsTable").getTable();
            const selected = oInnerTable.getSelectedItem();

            if (!selected) {
                MessageToast.show("Select a student first");
                return;
            }

            const studentId = selected.getBindingContext().getProperty("student_id");

            MessageBox.confirm("Delete this student?", {
                onClose: action => {
                    if (action === "OK") {
                        this.getView().getModel().remove(`/Students(${studentId})`, {
                            success: () => {
                                MessageToast.show("Student deleted");
                                this.byId("StudentsTable").rebindTable();
                            },
                            error: err => {
                                MessageBox.error("Delete failed");
                                console.error(err);
                            }
                        });
                    }
                }
            });
        },

        /* ========================================================= */
        /* ======= SINGLE SAVE HANDLER (CREATE / EDIT) ============= */
        /* ========================================================= */

        onSave: function () {
            if (this.oFragModel.getProperty("/isCreate")) {
                this.onSaveCreate();
            } else {
                this.onSaveEdit();
            }
        },

        /* ========================================================= */
        /* =========== COLLECT PAYLOAD FOR BOTH MODES ============== */
        /* ========================================================= */

        _collectPayload: function () {
            const id = Number(this.byId("idInput").getValue());
            const name = this.byId("nameInput").getValue();
            const stream = this.byId("streamInput").getValue();
            const phone = this.byId("phoneInput").getValue();
            const house = this.byId("houseInput").getValue();

            const rows = this.byId("AddressCreateTable").getItems();
            const addresses = rows.map(item => {
                const cells = item.getCells();
                return {
                    city: cells[0].getValue(),
                    state: cells[1].getValue(),
                    pin: cells[2].getValue()
                };
            });

            return {
                student_id: id,
                name,
                stream,
                phone,
                house,
                addresses
            };
        },

        /* ========================================================= */
        onCancelCreate: function () {
            this.oDialog.then(d => d.close());
        }

    });
});