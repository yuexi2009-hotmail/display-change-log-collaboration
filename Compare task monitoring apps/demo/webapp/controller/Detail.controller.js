sap.ui.define([
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (BaseController, JSONModel, MessageToast) {
    "use strict";

    return BaseController.extend("com.sap.demo.taskmon.controller.Detail", {

        onInit: function () {
            var oViewModel = new JSONModel({ pageTitle: "", currentItem: {} });
            this.getView().setModel(oViewModel, "view");

            this.oRouter = this.getOwnerComponent().getRouter();
            this.oModel = this.getOwnerComponent().getModel();

            this.oRouter.getRoute("detail").attachPatternMatched(this._onRouteMatched, this);
            this.oRouter.getRoute("subtaskDetail").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            this._taskId = oEvent.getParameter("arguments").taskId || this._taskId;
            this._loadTask(this._taskId);
        },

        _loadTask: function (sId) {
            var oTasksModel = this.getOwnerComponent().getModel("tasks");
            var aTasks = oTasksModel.getProperty("/tasks") || [];
            var oTask = aTasks.find(function (t) { return t.id === sId; });
            if (!oTask) { return; }

            var oViewModel = this.getView().getModel("view");
            oViewModel.setProperty("/currentItem", oTask);
            oViewModel.setProperty("/pageTitle", oTask.taskAction);
            oViewModel.setProperty("/subtaskCount", oTask.subtasks ? oTask.subtasks.length : 0);
        },

        onSubtaskPress: function (oEvent) {
            var oSource = oEvent.getSource();
            var oCtx = oSource.getBindingContext("view")
                    || (oSource.getParent && oSource.getParent().getBindingContext("view"));
            if (!oCtx) { return; }
            var sSubtaskId = oCtx.getProperty("id");
            var oNextUIState = this.getOwnerComponent().getHelper().getNextUIState(2);
            this.oRouter.navTo("subtaskDetail", {
                layout: oNextUIState.layout,
                taskId: this._taskId,
                subtaskId: sSubtaskId
            });
        },

        handleFullScreen: function () {
            var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/fullScreen");
            this.oRouter.navTo("detail", { layout: sNextLayout, taskId: this._taskId });
        },

        handleExitFullScreen: function () {
            var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
            this.oRouter.navTo("detail", { layout: sNextLayout, taskId: this._taskId });
        },

        handleClose: function () {
            var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/midColumn/closeColumn");
            this.oRouter.navTo("list", { layout: sNextLayout });
        },

        formatStatusState: function (sStatus) {
            switch (sStatus) {
                case "Completed":       return "Success";
                case "Failed":          return "Error";
                case "In Progress":     return "Warning";
                case "Partial Success": return "Warning";
                case "Cancelled":       return "None";
                default:                return "None";
            }
        }
    });
});
