

/*

    Tareas:
    ------

    1) Modificar a función "generarSuperficie" para que tenga en cuenta los parametros filas y columnas al llenar el indexBuffer
       Con esta modificación deberían poder generarse planos de N filas por M columnas

    2) Modificar la funcion "dibujarMalla" para que use la primitiva "triangle_strip"

    3) Crear nuevos tipos funciones constructoras de superficies

        3a) Crear la función constructora "Esfera" que reciba como parámetro el radio

        3b) Crear la función constructora "TuboSenoidal" que reciba como parámetro la amplitud de onda, longitud de onda, radio del tubo y altura.
        (Ver imagenes JPG adjuntas)
        
        
    Entrega:
    -------

    - Agregar una variable global que permita elegir facilmente que tipo de primitiva se desea visualizar [plano,esfera,tubosenoidal]
    
*/


var superficie3D;
var mallaDeTriangulos;
var isMobile = /Android|webOS|iPhone|iPad|iPod/i.test(navigator.userAgent);

var filas=100;
var columnas=100;

var diferencial=0.01;

var Options = function() {
    this.distanciaCamara = 3;
    this.alturaCamara = 2;
    this.velocidadAngular = 0.15;
    this.modo = "smooth";
    this.primitiva = "plano";
    this.filas = 100;
    this.columnas = 100;
};
var opciones = new Options();

function crearGeometria(){
    if (isMobile)
        primitiva = opciones.primitiva;

    switch(primitiva){
        case "plano":
        default:
            superficie3D=new Plano(1, 1.5);
            break;
        case "esfera":
            superficie3D=new Esfera(2);
            break;
        case "tubo":
            superficie3D=new TuboSenoidal(0.5, 0.25, 1, 1.5);
            break;
    }

    var filas_ = filas;
    var columnas_ = columnas;
    if (isMobile){
        filas_ = opciones.filas;
        columnas_ = opciones.columnas;
    }
        
    mallaDeTriangulos=generarSuperficie(superficie3D,filas_,columnas_);
    
}

function dibujarGeometria(){

    dibujarMalla(mallaDeTriangulos);

}

function Plano(ancho,largo){

    this.getPosicion=function(u,v){

        var x=(u-0.5)*ancho*2;
        var z=(v-0.5)*largo*2;
        return [x,0,z];
    }

    this.getNormal=function(u,v){
        return [0,1,0];
    }

    this.getCoordenadasTextura=function(u,v){
        return [u,v];
    }
}

function Esfera(radio){
    this.getPosicion=function(u,v){
        var y=(v-0.5) * radio * 2;
        var radioActual = (radio**2 - y**2)**(1/2);
        var x=radioActual * Math.sin(u * 2 * Math.PI);
        var z=radioActual * Math.cos(u * 2 * Math.PI);
        return [x,y,z];
    }

    this.getNormal=function(u,v){
        var pos = this.getPosicion(u,v)
        return pos / (pos[0]**2 + pos[1] ** 2 + pos[2] ** 2);
    }

    this.getCoordenadasTextura=function(u,v){
        return [u,v];
    }
}

function TuboSenoidal(amplitudOnda, longitudOnda, radio, altura){
    this.getPosicion=function(u,v){
        var y=(v-0.5) * altura * 2;
        var radioActual = Math.sin(v * 2 * Math.PI / longitudOnda) * amplitudOnda * 0.5 + radio;
        var x=radioActual * Math.sin(u * 2 * Math.PI);
        var z=radioActual * Math.cos(u * 2 * Math.PI);
        return [x,y,z];
    }

    this.getNormal=function(u,v){
        var tan1 = this.getPosicion(u + diferencial,v);
        var tan2 = this.getPosicion(u,v + diferencial);
        var vec_normal = vec3.create();
        vec3.cross(vec_normal, tan1, tan2);
        return vec_normal;
    }

    this.getCoordenadasTextura=function(u,v){
        return [u,v];
    }
}

function generarSuperficie(superficie,filas,columnas){
    
    positionBuffer = [];
    normalBuffer = [];
    uvBuffer = [];

    for (var i=0; i <= filas; i++) {
        for (var j=0; j <= columnas; j++) {

            var u=j/columnas;
            var v=i/filas;

            var pos=superficie.getPosicion(u,v);

            positionBuffer.push(pos[0]);
            positionBuffer.push(pos[1]);
            positionBuffer.push(pos[2]);

            var nrm=superficie.getNormal(u,v);

            normalBuffer.push(nrm[0]);
            normalBuffer.push(nrm[1]);
            normalBuffer.push(nrm[2]);

            var uvs=superficie.getCoordenadasTextura(u,v);

            uvBuffer.push(uvs[0]);
            uvBuffer.push(uvs[1]);0

        }
    }

    function getIndex(i,j){return i * (columnas + 1) + j;}

    indexBuffer=[];  

    for (i=0; i < filas; i++) {
        for (j=0; j <= columnas; j++) {
            indexBuffer.push(getIndex(i, j));
            indexBuffer.push(getIndex(i + 1, j));            
        }
        indexBuffer.push(getIndex(i + 1, columnas));
        indexBuffer.push(getIndex(i + 1, 0));
    }
    
    // Creación e Inicialización de los buffers

    webgl_position_buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, webgl_position_buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positionBuffer), gl.STATIC_DRAW);
    webgl_position_buffer.itemSize = 3;
    webgl_position_buffer.numItems = positionBuffer.length / 3;

    webgl_normal_buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, webgl_normal_buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normalBuffer), gl.STATIC_DRAW);
    webgl_normal_buffer.itemSize = 3;
    webgl_normal_buffer.numItems = normalBuffer.length / 3;

    webgl_uvs_buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, webgl_uvs_buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvBuffer), gl.STATIC_DRAW);
    webgl_uvs_buffer.itemSize = 2;
    webgl_uvs_buffer.numItems = uvBuffer.length / 2;


    webgl_index_buffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, webgl_index_buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indexBuffer), gl.STATIC_DRAW);
    webgl_index_buffer.itemSize = 1;
    webgl_index_buffer.numItems = indexBuffer.length;

    return {
        webgl_position_buffer,
        webgl_normal_buffer,
        webgl_uvs_buffer,
        webgl_index_buffer
    }
}

function dibujarMalla(mallaDeTriangulos){
    
    // Se configuran los buffers que alimentaron el pipeline
    gl.bindBuffer(gl.ARRAY_BUFFER, mallaDeTriangulos.webgl_position_buffer);
    gl.vertexAttribPointer(shaderProgram.vertexPositionAttribute, mallaDeTriangulos.webgl_position_buffer.itemSize, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mallaDeTriangulos.webgl_uvs_buffer);
    gl.vertexAttribPointer(shaderProgram.textureCoordAttribute, mallaDeTriangulos.webgl_uvs_buffer.itemSize, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mallaDeTriangulos.webgl_normal_buffer);
    gl.vertexAttribPointer(shaderProgram.vertexNormalAttribute, mallaDeTriangulos.webgl_normal_buffer.itemSize, gl.FLOAT, false, 0, 0);
       
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mallaDeTriangulos.webgl_index_buffer);

    if ((!isMobile && modo!="wireframe") || (isMobile && opciones.modo!="wireframe")){
        gl.uniform1i(shaderProgram.useLightingUniform,(lighting=="true"));                    
        gl.drawElements(gl.TRIANGLE_STRIP, mallaDeTriangulos.webgl_index_buffer.numItems, gl.UNSIGNED_SHORT, 0);
    }
    
    if ((!isMobile && modo!="smooth") || (isMobile && opciones.modo!="smooth")) {
        gl.uniform1i(shaderProgram.useLightingUniform,false);
        gl.drawElements(gl.LINE_STRIP, mallaDeTriangulos.webgl_index_buffer.numItems, gl.UNSIGNED_SHORT, 0);
    }
}

