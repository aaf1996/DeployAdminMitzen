ns('Mitosiz.Site.TopEmperorVIP.Index')
Mitosiz.Site.TopEmperorVIP.Index.Controller = function () {
    var base = this;
    base.Initialize = function () {
        base.Function.clsNumberPagination();
        base.Control.btnSearch().click(base.Event.btnSearchClick);
        base.Control.btnClear().click(base.Event.btnClearClick);
        base.Control.btnExport().click(base.Event.btnExportClick);
        base.Ajax.AjaxGetPeriods.submit();
    };
    base.Parameters = {
        currentPage: 1,
        totalPages: 1,
        sizePagination: 10
    };
    base.Control = {
        divPagination: function () { return $('#pagination'); },
        tbodyTable: function () { return $('#tbodyTable'); },
        txtUserIdFilter: function () { return $('#txtUserIdFilter'); },
        txtNamesFilter: function () { return $('#txtNamesFilter'); },
        slcPeriodFilter: function () { return $('#slcPeriodFilter'); },
        btnSearch: function () { return $('#btnSearch'); },
        btnClear: function () { return $('#btnClear'); },
        btnExport: function () { return $('#btnExport'); },
        lblMinimumVIP: function () { return $('#lblMinimumVIP'); },
    };
    base.Event = {
        AjaxGetPeriodSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Control.slcPeriodFilter().empty();
                    $.each(data.data, function (key, value) {
                        base.Control.slcPeriodFilter().append($('<option>', {
                            value: value.networkPeriodId,
                            text: value.periodName
                        }));
                    });
                    base.Control.slcPeriodFilter().selectpicker('refresh');
                    base.Function.GetTopEmperorVIPForAdmin();
                }
                else {
                    base.Function.ShowError();
                }
            }
        },
        AjaxGetTopEmperorVIPForAdminSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Parameters.totalPages = data.data.totalPages;
                    base.Control.lblMinimumVIP().text(data.data.minimumVIP);
                    base.Function.FillData(data.data.topEmperorVIPForAdmin);
                }
                else {
                    base.Function.ShowError();
                }
            }
        },
        AjaxGetReportTopEmperorVIPSuccess: function (data) {
            if (data) {
                $('#loading-area').fadeOut();
                if (data.isSuccess) {
                    window.open(data.data);
                }
                else {
                    base.Function.ShowError();
                }
            }
        },
        AjaxError: function () {
            base.Function.ShowError();
        },
        btnSearchClick: function () {
            base.Parameters.currentPage = 1;
            base.Function.GetTopEmperorVIPForAdmin();
        },
        btnClearClick: function () {
            base.Function.ClearFilters();
            base.Parameters.currentPage = 1;
            base.Function.GetTopEmperorVIPForAdmin();
        },
        btnExportClick: function () {
            $('#loading-area').fadeIn();
            base.Ajax.AjaxGetReportTopEmperorVIP.data = base.Function.GetRequest();
            base.Ajax.AjaxGetReportTopEmperorVIP.submit();
        },
    };
    base.Ajax = {
        AjaxGetPeriods: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TopEmperorVIP.Actions.GetNetworkPeriodForTopEmperorVIP,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetPeriodSuccess,
            onError: base.Event.AjaxError
        }),
        AjaxGetTopEmperorVIPForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TopEmperorVIP.Actions.GetTopEmperorVIPForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetTopEmperorVIPForAdminSuccess,
            onError: base.Event.AjaxError
        }),
        AjaxGetReportTopEmperorVIP: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TopEmperorVIP.Actions.GetReportTopEmperorVIP,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetReportTopEmperorVIPSuccess,
            onError: base.Event.AjaxError
        }),
    };
    base.Function = {
        UpdatePagination: function () {
            base.Control.divPagination().empty();
            base.Control.divPagination().append('<li class="page-item page-indicator"><a class="page-link" href="#" id="prev">«</a></li>');

            if (base.Parameters.totalPages <= 5) {
                for (var i = 1; i <= base.Parameters.totalPages; i++) {
                    base.Control.divPagination().append('<li class="page-item ' + (i === base.Parameters.currentPage ? 'active' : '') + '"><a class="page-link" href="#">' + i + '</a></li>');
                }
            } else {
                var startPage = Math.max(1, base.Parameters.currentPage - 2);
                var endPage = Math.min(base.Parameters.totalPages, base.Parameters.currentPage + 2);

                if (base.Parameters.currentPage >= base.Parameters.totalPages - 2) {
                    startPage = base.Parameters.totalPages - 4;
                }

                if (startPage > 1) {
                    base.Control.divPagination().append('<li class="page-item"><a class="page-link" href="#">1</a></li>');
                    if (startPage > 2) {
                        if (base.Parameters.currentPage != base.Parameters.totalPages) {
                            endPage--;
                        }
                        startPage++;
                        var valueHidden = startPage - 1;
                        base.Control.divPagination().append('<li class="page-item page-indicator"><a value-hidden="' + valueHidden + '" class="page-link" href="#">..</a></li>');
                    }
                }

                for (var i = startPage; i <= endPage; i++) {
                    base.Control.divPagination().append('<li class="page-item ' + (i === base.Parameters.currentPage ? 'active' : '') + '"><a class="page-link" href="#">' + i + '</a></li>');
                }

                if (endPage < base.Parameters.totalPages) {
                    if (endPage < base.Parameters.totalPages - 1) {
                        var valueHidden = endPage + 1;
                        base.Control.divPagination().append('<li class="page-item page-indicator"><a value-hidden="' + valueHidden + '" class="page-link" href="#">..</a></li>');
                    }
                    base.Control.divPagination().append('<li class="page-item"><a class="page-link" href="#">' + base.Parameters.totalPages + '</a></li>');
                }
            }

            base.Control.divPagination().append('<li class="page-item page-indicator"><a class="page-link" href="#" id="next">»</a></li>');
        },
        clsNumberPagination: function () {
            var parentElement = $(document);
            parentElement.on('click', '.page-link', function () {
                var page = $(this).text();
                if (page === '«') {
                    if (base.Parameters.currentPage > 1) {
                        base.Parameters.currentPage--;
                    }
                } else if (page === '»') {
                    if (base.Parameters.currentPage < base.Parameters.totalPages) {
                        base.Parameters.currentPage++;
                    }
                } else if (page === '..') {
                    base.Parameters.currentPage = parseInt($(this).attr('value-hidden'));
                } else {
                    base.Parameters.currentPage = parseInt(page);
                }
                base.Function.GetTopEmperorVIPForAdmin();
            });
        },
        GetRequest: function () {
            var userId = (base.Control.txtUserIdFilter().val() == "") ? 0 : parseInt(base.Control.txtUserIdFilter().val());
            return {
                number: base.Parameters.currentPage,
                size: base.Parameters.sizePagination,
                userId: userId,
                networkPeriodId: base.Control.slcPeriodFilter().val(),
                names: base.Control.txtNamesFilter().val()
            };
        },
        GetTopEmperorVIPForAdmin: function () {
            base.Ajax.AjaxGetTopEmperorVIPForAdmin.data = base.Function.GetRequest();
            base.Ajax.AjaxGetTopEmperorVIPForAdmin.submit();
        },
        FillData: function (listData) {
            base.Control.tbodyTable().empty();
            if (listData.length == 0) {
                base.Control.tbodyTable().append('<tr><td colspan="17" style="text-align: center;">No hay empresarios VIP 200 para los filtros seleccionados</td></tr>');
            }
            listData.forEach(function (data) {
                // .text() evita que un nombre con HTML se ejecute en la pagina
                var row = $('<tr style="text-align: center;">');
                [data.top, data.userId, data.recognitionName, data.pp, data.elite, data.level1, data.level2, data.level3, data.quantityVIP,
                data.phone, data.department, data.province, data.district, data.patron, data.patronPhone, data.risingDiamond, data.risingDiamondPhone
                ].forEach(function (value, index) {
                    var cell = $('<td>').text(value);
                    if (index == 0 || index == 8) {
                        cell.css('font-weight', 'bold');
                    }
                    row.append(cell);
                });
                base.Control.tbodyTable().append(row);
            });
            base.Function.UpdatePagination();
        },
        ClearFilters: function () {
            base.Control.txtUserIdFilter().val("");
            base.Control.txtNamesFilter().val("");
            base.Control.slcPeriodFilter().find('option:first').prop('selected', true);
            base.Control.slcPeriodFilter().selectpicker('refresh');
        },
        ShowError: function () {
            $('#loading-area').fadeOut();
            Swal.fire("Oops...", "No se pudo obtener el reporte, inténtelo de nuevo.", "error");
        },
    };
}
