sap.ui.define([
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (BaseController, JSONModel, MessageToast) {
    "use strict";

    return BaseController.extend("com.sap.demo.taskmon.controller.SubtaskDetail", {

        onInit: function () {
            var oViewModel = new JSONModel({ pageTitle: "", currentItem: {}, generalCount: 0 });
            this.getView().setModel(oViewModel, "view");

            this.oRouter = this.getOwnerComponent().getRouter();
            this.oModel = this.getOwnerComponent().getModel();

            this.oRouter.getRoute("subtaskDetail").attachPatternMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            var oArgs = oEvent.getParameter("arguments");
            this._taskId = oArgs.taskId || this._taskId;
            this._subtaskId = oArgs.subtaskId || this._subtaskId;
            this._loadSubtask(this._taskId, this._subtaskId);
        },

        _loadSubtask: function (sTaskId, sSubtaskId) {
            var oTasksModel = this.getOwnerComponent().getModel("tasks");
            var aTasks = oTasksModel.getProperty("/tasks") || [];
            var oTask = aTasks.find(function (t) { return t.id === sTaskId; });
            if (!oTask) { return; }

            var aSubtasks = oTask.subtasks || [];
            var oSubtask = aSubtasks.find(function (s) { return s.id === sSubtaskId; });
            if (!oSubtask) { return; }

            var oItem = Object.assign({}, oSubtask, { createdBy: oTask.createdBy });
            var oViewModel = this.getView().getModel("view");
            oViewModel.setProperty("/currentItem", oItem);
            oViewModel.setProperty("/pageTitle", oSubtask.name);
            oViewModel.setProperty("/generalCount", (oSubtask.generalItems || []).length);
        },

        onTabSelect: function (oEvent) {
            MessageToast.show("Tab: " + oEvent.getParameter("key"));
        },

        handleFullScreen: function () {
            var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/endColumn/fullScreen");
            this.oRouter.navTo("subtaskDetail", { layout: sNextLayout, taskId: this._taskId, subtaskId: this._subtaskId });
        },

        handleExitFullScreen: function () {
            var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/endColumn/exitFullScreen");
            this.oRouter.navTo("subtaskDetail", { layout: sNextLayout, taskId: this._taskId, subtaskId: this._subtaskId });
        },

        handleClose: function () {
            var sNextLayout = this.oModel.getProperty("/actionButtonsInfo/endColumn/closeColumn");
            this.oRouter.navTo("detail", { layout: sNextLayout, taskId: this._taskId });
        },

        formatStatusState: function (sStatus) {
            switch (sStatus) {
                case "Completed":       return "Success";
                case "Failed":          return "Error";
                case "In Progress":     return "Warning";
                case "Partial Success": return "Warning";
                default:                return "None";
            }
        }
    });
});
