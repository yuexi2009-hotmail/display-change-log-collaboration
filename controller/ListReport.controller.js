sap.ui.define([
    "./BaseController",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/ui/core/Locale",
    "sap/m/Token",
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
    "sap/ui/comp/filterbar/FilterBar",
    "sap/m/SearchField",
    "sap/ui/table/Column",
    "sap/m/Column",
    "sap/m/ColumnListItem",
    "sap/m/Text",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (BaseController, Filter, FilterOperator, Sorter, JSONModel, DateFormat, Locale, Token, ValueHelpDialog, FilterBar, SearchField, GridColumn, ResponsiveColumn, ColumnListItem, Text, MessageToast, MessageBox) {
    "use strict";

    var oTimestampFormat = DateFormat.getDateTimeInstance({
        pattern: "MMM d, yyyy, h:mm:ssa"
    }, new Locale("en-US"));
    var oFilterDateFormat = DateFormat.getDateInstance({ pattern: "yyyy-MM-dd" });
    var mValueHelpConfig = {
        objectName: { entitySet: "ObjectNames" },
        collaborationId: { entitySet: "CollaborationIDs", showDescription: true },
        field: { entitySet: "Fields" },
        oldValue: { entitySet: "OldValues" },
        newValue: { entitySet: "NewValues" },
        changedBy: { entitySet: "Users" },
        changeReasonCode: { entitySet: "ReasonCodes", showDescription: true }
    };
    var aValueHelpFields = Object.keys(mValueHelpConfig);
    var sLoggingStorageKey = "change-log-collaboration.loggingConfiguration";

    function isValidRetention(iDays) {
        return Number.isInteger(iDays) && iDays >= 1 && iDays <= 9999;
    }

    return BaseController.extend("com.sap.demo.taskmon.controller.ListReport", {

        onInit: function () {
            this.getView().setModel(this.getOwnerComponent().getModel("changeLogService"));
            this.getView().setModel(new JSONModel(this._loadLoggingConfiguration()), "logging");
            aValueHelpFields.forEach(function (sKey) {
                this.byId(sKey + "Filter").addValidator(function (oArgs) {
                    var sText = oArgs.text.trim();
                    return sText ? new Token({ key: sText, text: sText }) : null;
                });
            }.bind(this));
            this.getOwnerComponent().getRouter()
                .getRoute("list")
                .attachPatternMatched(this._onRouteMatched, this);

            this.getView().addEventDelegate({
                onAfterRendering: function () {
                    var oFilterBar = this.byId("filterBar");
                    if (oFilterBar && oFilterBar.setFilterBarExpanded) {
                        oFilterBar.setFilterBarExpanded(true);
                    }
                }.bind(this)
            });
        },

        _onRouteMatched: function () {
            var oTable = this.byId("tasksTable");
            var oInnerTable = oTable && oTable.getTable();
            if (oInnerTable) { oInnerTable.removeSelections(true); }
        },

        _loadLoggingConfiguration: function () {
            try {
                var oStored = JSON.parse(window.localStorage.getItem(sLoggingStorageKey));
                if (oStored && typeof oStored.enabled === "boolean" && isValidRetention(oStored.retentionDays)) {
                    return { enabled: oStored.enabled, retentionDays: oStored.retentionDays };
                }
            } catch (oError) {
                // The mocked app also works when browser storage is unavailable.
            }
            return { enabled: true, retentionDays: 90 };
        },

        onConfigureLogging: async function () {
            var oSettings = Object.assign({}, this.getView().getModel("logging").getData());
            var oDraftModel = this.getView().getModel("loggingDraft");
            if (oDraftModel) {
                oDraftModel.setData(oSettings);
            } else {
                this.getView().setModel(new JSONModel(oSettings), "loggingDraft");
            }
            if (!this._pLoggingDialog) {
                this._pLoggingDialog = this.loadFragment({ name: "com.sap.demo.taskmon.view.LoggingConfiguration" });
            }
            var oDialog = await this._pLoggingDialog;
            this.byId("loggingRetentionDays").setValueState("None");
            oDialog.open();
        },

        onSaveLoggingConfiguration: async function () {
            var oDraft = this.getView().getModel("loggingDraft").getData();
            var oCurrent = this.getView().getModel("logging").getData();
            var oRetention = this.byId("loggingRetentionDays");
            var iDays = oRetention.getValue();
            var oBundle = await this.getView().getModel("i18n").getResourceBundle();
            if (oDraft.enabled && (oRetention.getValueState() === "Error" || !isValidRetention(iDays))) {
                oRetention.setValueState("Error").setValueStateText(oBundle.getText("loggingInvalidRetention"));
                return;
            }
            var oSettings = {
                enabled: !!oDraft.enabled,
                retentionDays: isValidRetention(iDays) ? iDays : oCurrent.retentionDays
            };
            // Check if anything changed
            var bChanged = oSettings.enabled !== oCurrent.enabled || oSettings.retentionDays !== oCurrent.retentionDays;
            if (!bChanged) {
                this.byId("loggingConfigurationDialog").close();
                return;
            }
            // Build change description
            var aChanges = [];
            if (oSettings.enabled !== oCurrent.enabled) {
                aChanges.push(oBundle.getText("loggingChangeEnabled", [oSettings.enabled ? "On" : "Off"]));
            }
            if (oSettings.retentionDays !== oCurrent.retentionDays) {
                aChanges.push(oBundle.getText("loggingChangeRetention", [oCurrent.retentionDays, oSettings.retentionDays]));
            }
            var sMessage = oBundle.getText("loggingConfirmSave") + "\n\n" + aChanges.join("\n");
            // Show confirmation dialog
            MessageBox.confirm(sMessage, {
                title: oBundle.getText("loggingConfirmTitle"),
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        this._applyLoggingSettings(oSettings, oBundle);
                    }
                }.bind(this)
            });
        },

        _applyLoggingSettings: function (oSettings, oBundle) {
            var bPersisted = true;
            try {
                window.localStorage.setItem(sLoggingStorageKey, JSON.stringify(oSettings));
            } catch (oError) {
                bPersisted = false;
            }
            this.getView().getModel("logging").setData(oSettings);
            this.byId("loggingConfigurationDialog").close();
            MessageToast.show(oBundle.getText(bPersisted ? "loggingSaved" : "loggingSessionOnly"));
        },

        onCancelLoggingConfiguration: function () {
            this.byId("loggingConfigurationDialog").close();
        },

        onSmartTableInitialise: function (oEvent) {
            var oSmartTable = oEvent.getSource();
            var oTable = oSmartTable.getTable();
            var mWidths = {
                objectName: "14rem", collaborationId: "12rem", action: "6rem",
                field: "10rem", oldValue: "9rem", newValue: "9rem", changedBy: "10rem",
                changedOn: "16rem", changeReasonCode: "12rem", changeReasonComment: "18rem"
            };
            oTable.setAutoPopinMode(true);
            oTable.setContextualWidth("Auto");
            oTable.setPopinLayout("Block");
            oTable.setMode("None");
            oTable.setSticky(["ColumnHeaders", "HeaderToolbar"]);
            oTable.getColumns().forEach(function (oColumn) {
                var oData = oColumn.data("p13nData");
                if (typeof oData === "string") { oData = JSON.parse(oData); }
                var sKey = oData && oData.leadingProperty;
                oColumn.setWidth(mWidths[sKey] || "10rem");
                oColumn.setPopinDisplay("Inline");
                oColumn.setImportance(["objectName", "action", "changedOn"].indexOf(sKey) >= 0 ? "High" : "Medium");
                var oHeader = oColumn.getHeader();
                if (oHeader && oHeader.setWrapping) { oHeader.setWrapping(false); }
            });
            // Hide the Copy button is handled by CSS
            this._bSmartTableReady = true;
            this._bindWhenReady();
        },

        onFilterBarInitialized: function () {
            this._bFilterBarReady = true;
            this._bindWhenReady();
        },

        _bindWhenReady: function () {
            if (this._bFilterBarReady && this._bSmartTableReady && !this._bInitialBindingDone) {
                this._bInitialBindingDone = true;
                this.byId("tasksTable").rebindTable();
            }
        },

        onBeforeRebindTable: function (oEvent) {
            var oBindingParams = oEvent.getParameter("bindingParams");
            if (this.byId("changedOnFilter").getValueState() === "Error") {
                oBindingParams.preventTableBind = true;
                return;
            }
            oBindingParams.filters = (oBindingParams.filters || []).concat(this._getExternalFilters());
            // Global Search is translated to an OR across our 10 properties,
            // not sent as an unsupported server-side search query option.
            if (oBindingParams.parameters && oBindingParams.parameters.custom) {
                delete oBindingParams.parameters.custom.search;
                delete oBindingParams.parameters.custom["search-focus"];
            }
            if (!oBindingParams.sorter.length) {
                oBindingParams.sorter.push(new Sorter("changedOn", true));
            }
        },

        _getExternalFilters: function () {
            var aFilters = [];
            var oSearch = this.byId("filterBar").getBasicSearchControl();
            var sSearch = oSearch ? oSearch.getValue().trim() : "";
            if (sSearch) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("objectName", FilterOperator.Contains, sSearch),
                        new Filter("collaborationId", FilterOperator.Contains, sSearch),
                        new Filter("action", FilterOperator.Contains, sSearch),
                        new Filter("field", FilterOperator.Contains, sSearch),
                        new Filter("oldValue", FilterOperator.Contains, sSearch),
                        new Filter("newValue", FilterOperator.Contains, sSearch),
                        new Filter("changedBy", FilterOperator.Contains, sSearch),
                        new Filter("changedOn", FilterOperator.Contains, sSearch),
                        new Filter("changeReasonCode", FilterOperator.Contains, sSearch),
                        new Filter("changeReasonComment", FilterOperator.Contains, sSearch)
                    ],
                    and: false
                }));
            }

            aValueHelpFields.forEach(function (sKey) {
                var aValues = this._getInputValues(this.byId(sKey + "Filter"));
                if (aValues.length) {
                    aFilters.push(new Filter({
                        filters: aValues.map(function (sValue) { return new Filter(sKey, FilterOperator.EQ, sValue); }),
                        and: false
                    }));
                }
            }.bind(this));

            var oDateRange = this.byId("changedOnFilter");
            var oFrom = oDateRange.getDateValue();
            var oTo = oDateRange.getSecondDateValue();
            if (oFrom) {
                aFilters.push(new Filter("changedOn", FilterOperator.BT,
                    oFilterDateFormat.format(oFrom) + " 00:00:00",
                    oFilterDateFormat.format(oTo || oFrom) + " 23:59:59"));
            }

            return aFilters;
        },

        _getInputValues: function (oInput) {
            var aValues = oInput.getTokens().map(function (oToken) { return oToken.getKey(); });
            var sPending = oInput.getValue().trim();
            if (sPending) { aValues.push(sPending); }
            return Array.from(new Set(aValues));
        },

        onValueHelpRequest: async function (oEvent) {
            var sKey = oEvent.getSource().data("filterKey");
            this._mValueHelpPromises = this._mValueHelpPromises || {};
            if (!this._mValueHelpPromises[sKey]) {
                this._mValueHelpPromises[sKey] = this._createValueHelp(sKey);
            }
            var oHelp = await this._mValueHelpPromises[sKey];
            oHelp.search.setValue("");
            oHelp.dialog.setTokens(this.byId(sKey + "Filter").getTokens().map(function (oToken) { return oToken.clone(); }));
            this._applyValueHelpFilters(oHelp);
            oHelp.dialog.open();
        },

        onCustomFilterChanged: function () {
            this.byId("filterBar").fireFilterChange();
        },

        _createValueHelp: async function (sKey) {
            var oConfig = mValueHelpConfig[sKey];
            var oBundle = await this.getView().getModel("i18n").getResourceBundle();
            var sLabel = oBundle.getText("col" + sKey.charAt(0).toUpperCase() + sKey.slice(1));
            var sDescriptionLabel = sKey === "collaborationId" ? "Collaboration Description" : "Description";
            var oHelp = { showDescription: !!oConfig.showDescription };
            var fnSearch = function () { this._applyValueHelpFilters(oHelp); }.bind(this);
            var oDialog = new ValueHelpDialog(this.getView().createId(sKey + "ValueHelp"), {
                title: sLabel,
                supportMultiselect: true,
                supportRanges: false,
                key: "value",
                descriptionKey: oConfig.showDescription ? "description" : "value",
                tokenDisplayBehaviour: "idOnly",
                ok: function (oConfirmEvent) {
                    this.byId(sKey + "Filter").setValue("").setTokens(oConfirmEvent.getParameter("tokens").map(function (oToken) {
                        return new Token({ key: oToken.getKey(), text: oToken.getKey() });
                    }));
                    this.onCustomFilterChanged();
                    oDialog.close();
                }.bind(this),
                cancel: function () { oDialog.close(); }
            });
            this.getView().addDependent(oDialog);
            oHelp.dialog = oDialog;
            oHelp.search = new SearchField(this.getView().createId(sKey + "ValueHelpSearch"), {
                width: "100%",
                placeholder: "Search",
                search: fnSearch
            });
            var oFilterBar = new FilterBar({
                advancedMode: false,
                useToolbar: true,
                filterBarExpanded: false,
                showFilterConfiguration: false,
                showRestoreButton: false,
                search: fnSearch
            });
            oHelp.filterBar = oFilterBar;
            oFilterBar.addStyleClass("changeLogValueHelpSearch");
            oFilterBar.setBasicSearch(oHelp.search);
            oDialog.setFilterBar(oFilterBar);
            var oTable = await oDialog.getTableAsync();
            oTable.setModel(this.getView().getModel());
            oHelp.table = oTable;
            var oBindingInfo = {
                path: "/" + oConfig.entitySet,
                sorter: new Sorter("value"),
                events: { dataReceived: function () { oDialog.update(); } }
            };
            if (oTable.isA("sap.ui.table.Table")) {
                oTable.addColumn(new GridColumn({ label: sLabel, width: oConfig.showDescription ? "15rem" : "auto", template: new Text({ text: "{value}" }) }));
                if (oConfig.showDescription) {
                    oTable.addColumn(new GridColumn({ label: sDescriptionLabel, template: new Text({ text: "{description}" }) }));
                }
                oTable.bindRows(oBindingInfo);
            } else {
                oTable.addColumn(new ResponsiveColumn({ header: new Text({ text: sLabel }) }));
                var aCells = [new Text({ text: "{value}" })];
                if (oConfig.showDescription) {
                    oTable.addColumn(new ResponsiveColumn({ header: new Text({ text: sDescriptionLabel }) }));
                    aCells.push(new Text({ text: "{description}" }));
                }
                oBindingInfo.template = new ColumnListItem({ cells: aCells });
                oTable.bindItems(oBindingInfo);
            }
            return oHelp;
        },

        _applyValueHelpFilters: function (oHelp) {
            if (!oHelp.table) { return; }
            var oBinding = oHelp.table.getBinding("rows") || oHelp.table.getBinding("items");
            var aFilters = [];
            var sSearch = oHelp.search.getValue().trim();
            if (sSearch) {
                var aProperties = oHelp.showDescription ? ["value", "description"] : ["value"];
                aFilters.push(new Filter({
                    filters: aProperties.map(function (sProperty) { return new Filter(sProperty, FilterOperator.Contains, sSearch); }),
                    and: false
                }));
            }
            oBinding.filter(aFilters);
        },

        onDateRangeChange: function (oEvent) {
            var oRange = oEvent.getSource();
            var bValid = oEvent.getParameter("valid");
            oRange.setValueState(bValid === false ? "Error" : "None");
            oRange.setValueStateText(bValid === false ? "Enter a valid date range." : "");
            this.onCustomFilterChanged();
        },

        onClearFilters: function () {
            this.byId("filterBar").setFilterData({}, true);
            var oSearch = this.byId("filterBar").getBasicSearchControl();
            if (oSearch) { oSearch.setValue(""); }
            aValueHelpFields.forEach(function (sKey) {
                this.byId(sKey + "Filter").setValue("").destroyTokens();
            }.bind(this));
            this.byId("changedOnFilter").setValue("").setDateValue(null).setSecondDateValue(null).setValueState("None");
            var oSmartTable = this.byId("tasksTable");
            var oVariant = Object.assign({}, oSmartTable.fetchVariant(), { filter: { filterItems: [] } });
            oSmartTable.applyVariant(oVariant);
            oSmartTable.rebindTable(true);
        },

        onBeforeVariantFetch: function () {
            var oRange = this.byId("changedOnFilter");
            var mSelections = {};
            aValueHelpFields.forEach(function (sKey) { mSelections[sKey] = this._getInputValues(this.byId(sKey + "Filter")); }.bind(this));
            this.byId("filterBar").setFilterData({
                _CUSTOM: {
                    valueHelpSelections: mSelections,
                    changedOnFrom: oRange.getDateValue() ? oFilterDateFormat.format(oRange.getDateValue()) : null,
                    changedOnTo: oRange.getSecondDateValue() ? oFilterDateFormat.format(oRange.getSecondDateValue()) : null
                }
            });
        },

        onAfterVariantLoad: function () {
            var oCustom = (this.byId("filterBar").getFilterData() || {})._CUSTOM || {};
            aValueHelpFields.forEach(function (sKey) {
                this.byId(sKey + "Filter").setValue("").setTokens(((oCustom.valueHelpSelections || {})[sKey] || []).map(function (sValue) {
                    return new Token({ key: sValue, text: sValue });
                }));
            }.bind(this));
            this.byId("changedOnFilter")
                .setValue("")
                .setDateValue(oCustom.changedOnFrom ? oFilterDateFormat.parse(oCustom.changedOnFrom) : null)
                .setSecondDateValue(oCustom.changedOnTo ? oFilterDateFormat.parse(oCustom.changedOnTo) : null)
                .setValueState("None");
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
        onMoreActions: function () { MessageToast.show("More actions"); },

        formatActionState: function (sAction) {
            switch (sAction) {
                case "Update": return "Warning";
                case "Link":
                case "Add": return "Success";
                case "Remove":
                case "Unlink": return "Error";
                default: return "None";
            }
        },

        formatTimestamp: function (sTimestamp) {
            if (!sTimestamp) { return ""; }
            var oDate = new Date(sTimestamp.replace(" ", "T"));
            return isNaN(oDate.getTime()) ? sTimestamp : oTimestampFormat.format(oDate);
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
