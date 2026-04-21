sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (Controller, UIComponent, JSONModel, MessageToast) {
    "use strict";

    return Controller.extend("my.cap.app.ui.studentsui.controller.AddressDetail", {

        onInit: function () {
            // UI state model (read/edit)
            this.getView().setModel(new JSONModel({
                editMode: false
            }), "addressView");

            UIComponent.getRouterFor(this)
                .getRoute("AddressDetail")
                .attachPatternMatched(this._onMatched, this);
        },

        _onMatched: function (evt) {
            const studentId = parseInt(evt.getParameter("arguments").student_id, 10);

            // Bind to student -> addresses navigation
            this.getView().bindElement({
                path: "/Students(" + studentId + ")",
                parameters: {
                    expand: "addresses"
                }
            });

            // Always start in read mode
            this.getView().getModel("addressView").setProperty("/editMode", false);
        },

        onEditAddresses: function () {
            this.getView().getModel("addressView").setProperty("/editMode", true);
        },

        onCancelAddresses: function () {
            this.getView().getModel().resetChanges();
            this.getView().getModel("addressView").setProperty("/editMode", false);
        },

        onSaveAddresses: function () {
            const oModel = this.getView().getModel();

            oModel.submitChanges({
                success: () => {
                    MessageToast.show("Addresses updated");
                    this.getView().getModel("addressView").setProperty("/editMode", false);

                    // Force refresh so computed full_address updates
                    oModel.refresh(true);
                },
                error: () => {
                    MessageToast.show("Address update failed");
                }
            });
        },

        onDeleteAddress: function () {
            const oTable = this.byId("addrTableEdit");
            const aItems = oTable.getSelectedItems();
            const oModel = this.getView().getModel();

            if (aItems.length === 0) {
                MessageToast.show("Select at least one address");
                return;
            }

            aItems.forEach(item => {
                oModel.remove(item.getBindingContext().getPath());
            });

            oModel.submitChanges({
                success: () => MessageToast.show("Address deleted"),
                error: () => MessageToast.show("Delete failed")
            });
        }

    });
});