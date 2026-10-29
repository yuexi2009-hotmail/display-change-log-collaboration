sap.ui.define([
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (BaseController, JSONModel, Filter, FilterOperator, MessageBox, MessageToast) {
    "use strict";

    return BaseController.extend("com.sap.demo.taskmon.controller.ListReport", {

        onInit: function () {
            var oViewModel = new JSONModel({ taskCount: 0 });
            this.getView().setModel(oViewModel, "view");

            this.getOwnerComponent().getRouter()
                .getRoute("list")
                .attachPatternMatched(this._onRouteMatched, this);

            this.getView().addEventDelegate({
                onAfterRendering: function () {
                    var oFilterBar = this.byId("filterBar");
                    if (oFilterBar && oFilterBar.setFilterBarExpanded) {
                        oFilterBar.setFilterBarExpanded(true);
                    }
                    this._updateCount();
                }.bind(this)
            });
        },

        _onRouteMatched: function () {
            var oTable = this.byId("tasksTable");
            if (oTable) { oTable.removeSelections(true); }
            this._updateCount();
        },

        _updateCount: function () {
            var oTable = this.byId("tasksTable");
            if (!oTable) { return; }
            var oBinding = oTable.getBinding("items");
            var iCount = oBinding ? oBinding.getLength() : 0;
            this.getView().getModel("view").setProperty("/taskCount", iCount);
        },

        onSearch: function () { this._applyFilters(); },
        onFilterLiveChange: function () { this._applyFilters(); },

        _applyFilters: function () {
            var oTable = this.byId("tasksTable");
            var oBinding = oTable.getBinding("items");
            var aFilters = [];

            var sSearch = this.byId("filterSearch").getValue();
            if (sSearch) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("description", FilterOperator.Contains, sSearch),
                        new Filter("correlationId", FilterOperator.Contains, sSearch),
                        new Filter("createdBy", FilterOperator.Contains, sSearch)
                    ],
                    and: false
                }));
            }

            var sType = this.byId("filterType").getSelectedKey();
            if (sType) { aFilters.push(new Filter("taskAction", FilterOperator.EQ, sType)); }

            var sStatus = this.byId("filterStatus").getSelectedKey();
            if (sStatus) { aFilters.push(new Filter("status", FilterOperator.EQ, sStatus)); }

            var sCreatedBy = this.byId("filterCreatedBy").getValue();
            if (sCreatedBy) { aFilters.push(new Filter("createdBy", FilterOperator.Contains, sCreatedBy)); }

            oBinding.filter(aFilters.length > 0
                ? new Filter({ filters: aFilters, and: true })
                : []);

            this._updateCount();
        },

        onItemPress: function (oEvent) {
            var oSource = oEvent.getSource();
            var oContext = oSource.getBindingContext("tasks")
                        || (oSource.getParent && oSource.getParent().getBindingContext("tasks"));
            if (!oContext) { return; }
            var sId = oContext.getProperty("id");
            var oNextUIState = this.getOwnerComponent().getHelper().getNextUIState(1);
            this.getOwnerComponent().getRouter().navTo("detail", {
                layout: oNextUIState.layout,
                taskId: sId
            });
        },

        onCopy: function () { MessageToast.show("Copy"); },
        onTableSettings: function () { MessageToast.show("Table Settings"); },
        onExport: function () { MessageToast.show("Export"); },
        onMoreActions: function () { MessageToast.show("More actions"); },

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
