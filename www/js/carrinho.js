var localCarrinho = localStorage.getItem('carrinho');

if (localCarrinho) {
    var carrinho = JSON.parse(localCarrinho);
    if (carrinho.length > 0) {
        //Tem item no carrinho
        //Renderizar
        renderizarCarrinho();

        //Somar totais dos produtos
        calcularTotal()

    } else {
        //mostrar carrinho vazinho
        carrinhoVazio()
    }
} else {
    //mostra carrinho vazio
    carrinhoVazio()
}

function renderizarCarrinho() {
    $("#listaCarrinho").empty();

    $.each(carrinho, function (index, itemCarrinho) {
        var itemDiv = `
        <div class="item-carrinho" data-index="${index}">
            <div class="area-img">
                <img src="${itemCarrinho.item.imagem}">
            </div>
            <div class="area-details">
                <div class="sup">
                    <span class="name-prod">${itemCarrinho.item.nome}</span>
                    <a data-index="${index}" class="delete-item" href="#">
                        <i class="mdi mdi-close"></i>
                    </a>
                </div>
                <div class="midle">
                    <span>${itemCarrinho.item.principal_caracteristica}</span>
                </div>
                <div class="preco-quantidade">
                    <span>${itemCarrinho.item.preco_promocional.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL'})}</span>
                    <div class="count">
                        <a class="minus" href="#" data-index="${index}">-</a>
                        <input readonly class="qtd-item" type="text" value="${itemCarrinho.quantidade}">
                        <a class="plus" href="#" data-index="${index}">+</a> 
                    </div>
                </div>
            </div>
        </div>
        `;
        $("#listaCarrinho").append(itemDiv);
    });

    // Event Handler: Remover item
    $(".delete-item").off().on('click', function () {
        var index = $(this).data('index');
        app.dialog.confirm('Tem certeza que deseja remover esse item?', 'Remover', function () {
            carrinho.splice(index, 1);
            localStorage.setItem('carrinho', JSON.stringify(carrinho));
            renderizarCarrinho();
            calcularTotal();
        });
    });

    // Event Handler: Diminuir quantidade
    $(".minus").off().on('click', function () {
        var index = $(this).data('index');

        if (carrinho[index].quantidade > 1) {
            carrinho[index].quantidade--;
        } else {
            let nome = carrinho[index].item.nome;
            app.dialog.confirm(`Gostaria de remover <strong>${nome}</strong>?`, 'Remover', function () {
                carrinho.splice(index, 1);
                localStorage.setItem('carrinho', JSON.stringify(carrinho));
                renderizarCarrinho();
                calcularTotal();
            });
            return;
        }

        let preco = carrinho[index].item.preco_promocional || carrinho[index].item.preco || 0;
        carrinho[index].total_item = carrinho[index].quantidade * preco;
        localStorage.setItem('carrinho', JSON.stringify(carrinho));
        renderizarCarrinho();
        calcularTotal();
    });

    // Event Handler: Aumentar quantidade
    $(".plus").off().on('click', function () {
        var index = $(this).data('index');
        carrinho[index].quantidade++;

        let preco = carrinho[index].item.preco_promocional || carrinho[index].item.preco || 0;
        carrinho[index].total_item = carrinho[index].quantidade * preco;
        localStorage.setItem('carrinho', JSON.stringify(carrinho));
        renderizarCarrinho();
        calcularTotal();
    });
}

function calcularTotal(){
    var totalCarrinho = 0;
    $.each(carrinho, function(_index, itemCarrinho) {
        totalCarrinho += itemCarrinho.total_item;
    });

    //Mostrar total
    $("#subtotal").html(totalCarrinho.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL'}));
}

function carrinhoVazio() {
    //mostra carrinho vazio
    console.log('carrinho está vazio');

    $("#listaCarrinho").empty();

    //sumir itens baixo
    $("#toolbarTotais").addClass('display-none');
    $("#toolbarCheckout").addClass('display-none');

    //mostrar GIF
    $("#listaCarrinho").html(`
        <div class="text-align-center">
            <img width="300" src="img/empty.gif">
        <br><span class="color-gray">Nada por enquanto...</span> 
        </div>
    `);
}

$("#esvaziar").on('click', function () {
    app.dialog.confirm('tem certeza que deseja esvaziar o carrinho?', '<strong>ESVAZIAR</strong>', function () {
        //Apagar o local storage
        localStorage.removeItem('carrinho');
        app.views.main.router.refreshPage();
    });
})

