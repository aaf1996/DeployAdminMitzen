ns('Mitosiz.Site.TopEmperorVIP.Index')
Mitosiz.Site.TopEmperorVIP.Index.Controller = function () {
    var base = this;
    base.Initialize = function () {
        base.Function.clsNumberPagination();
        base.Function.clsUpdateDataClick();
        base.Control.btnUpdateModal().click(base.Event.btnUpdateModalClick);
        base.Function.GetTopEmperorVIPRulesForAdmin();
    };
    base.Parameters = {
        currentPage: 1,
        totalPages: 1,
        sizePagination: 10,
        networkPeriodId: 0,
        listData: [],
    };
    base.Control = {
        divPagination: function () { return $('#pagination'); },
        tbodyTable: function () { return $('#tbodyTable'); },
        modalSave: function () { return $('#modalSave'); },
        txtPeriodName: function () { return $('#txtPeriodName'); },
        txtMinimumVIP: function () { return $('#txtMinimumVIP'); },
        btnUpdateModal: function () { return $('#btnUpdateModal'); },
    };
    base.Event = {
        AjaxGetTopEmperorVIPRulesForAdminSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Parameters.totalPages = data.data.totalPages;
                    base.Function.FillData(data.data.topEmperorVIPRulesForAdmin);
                }
                else {
                    base.Event.AjaxError();
                }
            }
        },
        AjaxUpdateTopEmperorVIPRulesForAdminSuccess: function (data) {
            if (data) {
                if (data.isSuccess) {
                    base.Control.modalSave().modal('hide');
                    Swal.fire("Excelente !!", "El puntaje fue actualizado !!", "success")
                    base.Function.GetTopEmperorVIPRulesForAdmin();
                }
                else {
                    Swal.fire("Oops...", data.message, "error");
                }
            }
        },
        AjaxError: function () {
            Swal.fire("Oops...", "Ocurrió un error, inténtelo de nuevo.", "error");
        },
        btnUpdateModalClick: function () {
            var minimumVIP = Number(base.Control.txtMinimumVIP().val());
            if (!Number.isInteger(minimumVIP) || minimumVIP <= 0) {
                Swal.fire("Oops...", "Ingrese un puntaje entero mayor a 0", "error");
                return;
            }
            base.Ajax.AjaxUpdateTopEmperorVIPRulesForAdmin.data = {
                networkPeriodId: base.Parameters.networkPeriodId,
                minimumVIP: minimumVIP,
            };
            base.Ajax.AjaxUpdateTopEmperorVIPRulesForAdmin.submit();
        },
    };
    base.Ajax = {
        AjaxGetTopEmperorVIPRulesForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TopEmperorVIP.Actions.GetTopEmperorVIPRulesForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxGetTopEmperorVIPRulesForAdminSuccess,
            onError: base.Event.AjaxError
        }),
        AjaxUpdateTopEmperorVIPRulesForAdmin: new Mitosiz.Site.UI.Web.Components.Ajax({
            action: Mitosiz.Site.TopEmperorVIP.Actions.UpdateTopEmperorVIPRulesForAdmin,
            autoSubmit: false,
            onSuccess: base.Event.AjaxUpdateTopEmperorVIPRulesForAdminSuccess,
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
                base.Function.GetTopEmperorVIPRulesForAdmin();
            });
        },
        GetTopEmperorVIPRulesForAdmin: function () {
            base.Ajax.AjaxGetTopEmperorVIPRulesForAdmin.data = {
                number: base.Parameters.currentPage,
                size: base.Parameters.sizePagination
            };
            base.Ajax.AjaxGetTopEmperorVIPRulesForAdmin.submit();
        },
        FillData: function (listData) {
            base.Parameters.listData = listData;
            base.Control.tbodyTable().empty();
            listData.forEach(function (data) {
                var action = !data.isEditable ? '' :
                    '<div class="dropdown">' +
                    '<button type="button" class="btn btn-success light sharp" data-bs-toggle="dropdown">' +
                    '<svg width="20px" height="20px" viewBox="0 0 24 24" version="1.1">' +
                    '<g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">' +
                    '<rect x="0" y="0" width="24" height="24" /><circle fill="#000000" cx="5" cy="12" r="2" /><circle fill="#000000" cx="12" cy="12" r="2" /><circle fill="#000000" cx="19" cy="12" r="2" />' +
                    '</g>' +
                    '</svg>' +
                    '</button>' +
                    '<div class="dropdown-menu">' +
                    '<a class="dropdown-item updateData" value="' + data.networkPeriodId + '" href="#">Actualizar</a>' +
                    '</div>' +
                    '</div>';
                var row = $('<tr style="text-align: center;">');
                row.append($('<td>').html(action));
                row.append($('<td>').append($('<strong>').text(data.networkPeriodId)));
                row.append($('<td>').text(data.periodName));
                row.append($('<td>').text(data.minimumVIP));
                row.append($('<td>').text(data.isInherited ? 'Heredado' : 'Configurado'));
                row.append($('<td>').text(data.isEditable ? 'Abierto' : 'Cerrado'));
                base.Control.tbodyTable().append(row);
            });
            base.Function.UpdatePagination();
        },
        clsUpdateDataClick: function () {
            var parentElement = $(document);
            parentElement.on('click', '.updateData', function () {
                var networkPeriodId = parseInt($(this).attr('value'));
                var data = base.Parameters.listData.find(function (item) { return item.networkPeriodId == networkPeriodId; });
                base.Parameters.networkPeriodId = networkPeriodId;
                base.Control.txtPeriodName().val(data.periodName);
                base.Control.txtMinimumVIP().val(data.minimumVIP);
                base.Control.modalSave().modal('show');
            });
        },
    };
}
